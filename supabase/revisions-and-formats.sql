-- Revisions by plan, and extra formats paid for when a project is sent (23-12-2026). For a database that already has
-- hardening.sql and changes.sql: run once, with the release of the site that shows it. The same functions stand in those
-- two files and in setup-all.sql. Safe to run again.

-- How many revisions a new project gets: the client's plan as the price list promises it (`PLAN_REVISIONS`,
-- src/lib/pricing.ts - keep the two in step). A live subscription's plan first, else the plan of the last video time
-- they got; 2 when the time was given by hand without a plan.
create or replace function public.plan_revisions(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select case coalesce(
      (select s.plan_key from public.subscriptions s where s.user_id = p_user and s.status in ('active', 'trialing', 'past_due') order by s.updated_at desc limit 1),
      (select l.plan_key from public.credit_ledger l where l.user_id = p_user and l.plan_key is not null and l.seconds > 0 order by l.created_at desc limit 1)
    )
    when 'personal' then 1
    when 'creator' then 1
    when 'pro' then 2
    when 'local' then 2
    when 'brand' then 3
    when 'enterprise' then 4
    else 2
  end;
$$;
revoke all on function public.plan_revisions(uuid) from public, anon, authenticated;

create or replace function public.submit_project(
  p_id uuid,
  p_title text,
  p_kind text,
  p_brief text,
  p_format text,
  p_duration integer,
  p_due date,
  p_answers jsonb,
  p_next_step text,
  p_files jsonb,
  p_client_name text,
  p_client_email text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  balance integer;
  created public.projects;
  f jsonb;
  prefix text;
  formats text[];
  total integer;
begin
  if uid is null then
    raise exception 'not_signed_in';
  end if;
  if p_id is null then
    raise exception 'invalid_id';
  end if;
  if p_duration is null or p_duration <= 0 or p_duration > 3600 then
    raise exception 'invalid_duration';
  end if;
  -- Normal delivery takes up to 10 days (`STANDARD_DELIVERY_DAYS`); a sooner date is a paid express request on the
  -- project (`request_project_change()`). One day less here, for clients whose date is behind the database's.
  if p_due < current_date + 9 then
    raise exception 'invalid_due';
  end if;
  if char_length(btrim(coalesce(p_title, ''))) = 0 or char_length(p_title) > 200
     or char_length(coalesce(p_kind, '')) > 100
     or char_length(coalesce(p_brief, '')) > 10000
     or char_length(coalesce(p_format, '')) > 150
     or char_length(coalesce(p_next_step, '')) > 500
     or char_length(coalesce(p_client_name, '')) > 200
     or char_length(coalesce(p_client_email, '')) > 320 then
    raise exception 'invalid_input';
  end if;
  if p_answers is not null and (jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) > 50 or char_length(p_answers::text) > 20000) then
    raise exception 'invalid_input';
  end if;
  if p_files is not null then
    if jsonb_typeof(p_files) <> 'array' or jsonb_array_length(p_files) > 30 then
      raise exception 'invalid_files';
    end if;
    prefix := uid::text || '/' || p_id::text || '/';
    for f in select * from jsonb_array_elements(p_files) loop
      if jsonb_typeof(f) <> 'object' or left(coalesce(f ->> 'path', ''), char_length(prefix)) <> prefix
         or position('..' in f ->> 'path') > 0 or char_length(coalesce(f ->> 'name', '')) > 300 then
        raise exception 'invalid_files';
      end if;
    end loop;
  end if;

  -- The first format is included; every other one costs the film's length again, as it does on a running project
  -- (`request_project_change()`).
  formats := case when btrim(coalesce(p_format, '')) = '' then array[]::text[] else string_to_array(p_format, ' + ') end;
  if exists (select 1 from unnest(formats) as x where x not in ('9:16 vertical', '16:9 horizontal', '1:1 square', '4:5 portrait', '4:3 classic', '3:4 portrait', '21:9 cinema'))
     or cardinality(formats) <> (select count(distinct x) from unnest(formats) as x) then
    raise exception 'invalid_format';
  end if;
  total := p_duration * greatest(cardinality(formats), 1);

  -- One submission at a time per client, so two tabs cannot spend the same seconds twice.
  perform pg_advisory_xact_lock(hashtext(uid::text));

  select coalesce(sum(seconds), 0) into balance from public.credit_ledger where user_id = uid;
  if balance < total then
    raise exception 'insufficient_credits';
  end if;

  insert into public.projects (id, user_id, title, kind, status, brief, format, duration_seconds, due_date, brief_answers, next_step, brief_files, client_name, client_email, revisions_total)
  values (p_id, uid, btrim(p_title), p_kind, 'brief', p_brief, p_format, p_duration, p_due, coalesce(p_answers, '[]'::jsonb), p_next_step, coalesce(p_files, '[]'::jsonb), p_client_name, p_client_email, public.plan_revisions(uid))
  returning * into created;

  insert into public.credit_ledger (user_id, seconds, kind, project_id, note)
  values (uid, -total, 'spend', created.id, left(btrim(p_title), 200));

  return to_jsonb(created);
end;
$$;

revoke all on function public.submit_project(uuid, text, text, text, text, integer, date, jsonb, text, jsonb, text, text) from public, anon;
grant execute on function public.submit_project(uuid, text, text, text, text, integer, date, jsonb, text, jsonb, text, text) to authenticated;

create or replace function public.request_project_change(p_project uuid, p_kind text, p_details jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  proj public.projects;
  req public.project_requests;
  balance integer;
  cap integer;
  new_due date;
  extra integer;
  need integer;
  fmt text;
  days_earlier integer;
  details jsonb;
  cost_s integer := 0;
  cost_c integer := 0;
begin
  if uid is null then
    raise exception 'not_signed_in';
  end if;
  select * into proj from public.projects where id = p_project and user_id = uid for update;
  if not found then
    raise exception 'not_found';
  end if;
  if proj.approved_at is not null or proj.status = 'delivered' then
    raise exception 'project_closed';
  end if;

  -- A request that was never paid for is replaced by the new one (any seconds it took go back first).
  insert into public.credit_ledger (user_id, seconds, kind, project_id, note)
  select uid, r.cost_seconds, 'refund', p_project, 'Change request replaced (' || p_kind || ')'
    from public.project_requests r
   where r.project_id = p_project and r.kind = p_kind and r.status = 'awaiting_payment' and r.cost_seconds > 0;
  update public.project_requests set status = 'cancelled', resolved_at = now()
   where project_id = p_project and kind = p_kind and status = 'awaiting_payment';
  if exists (select 1 from public.project_requests where project_id = p_project and kind = p_kind and status = 'requested') then
    raise exception 'request_open';
  end if;

  perform pg_advisory_xact_lock(hashtext(uid::text));
  select coalesce(sum(seconds), 0) into balance from public.credit_ledger where user_id = uid;

  if p_kind = 'deadline' then
    if proj.status not in ('brief', 'scripting', 'production') then
      raise exception 'not_allowed_now';
    end if;
    begin
      new_due := (p_details ->> 'date')::date;
    exception when others then
      raise exception 'invalid_date';
    end;
    if new_due is null or new_due < current_date + 2 or new_due > current_date + 365 or new_due = proj.due_date then
      raise exception 'invalid_date';
    end if;
    -- Without a date of its own the project counts from its normal delivery date, 10 days after it was sent.
    days_earlier := greatest(coalesce(proj.due_date, (proj.created_at at time zone 'utc')::date + 10) - new_due, 0);
    cost_c := days_earlier * 5000;
    details := jsonb_build_object('from', proj.due_date, 'to', new_due, 'days_earlier', days_earlier);

  elsif p_kind = 'duration' then
    if proj.status not in ('brief', 'scripting', 'production') then
      raise exception 'not_allowed_now';
    end if;
    extra := nullif(p_details ->> 'seconds', '')::integer;
    if extra is null or extra < 5 or extra % 5 <> 0 then
      raise exception 'invalid_length';
    end if;
    if coalesce(proj.duration_seconds, 0) + extra > 600 then
      raise exception 'over_max_length';
    end if;
    -- From the video time first; whatever is missing is bought at the one-time price.
    -- A film in several formats grows in each of them.
    need := extra * greatest(1, coalesce(array_length(string_to_array(nullif(btrim(proj.format), ''), ' + '), 1), 1));
    cost_s := least(need, greatest(balance, 0));
    cost_c := (need - cost_s) * 1190;
    details := jsonb_build_object('from', coalesce(proj.duration_seconds, 0), 'to', coalesce(proj.duration_seconds, 0) + extra, 'extra', extra, 'bought', need - cost_s);

  elsif p_kind = 'format' then
    if proj.status not in ('brief', 'scripting', 'production', 'review') then
      raise exception 'not_allowed_now';
    end if;
    fmt := p_details ->> 'format';
    if fmt is null or fmt not in ('9:16 vertical', '16:9 horizontal', '1:1 square', '4:5 portrait', '4:3 classic', '3:4 portrait', '21:9 cinema') then
      raise exception 'invalid_format';
    end if;
    if position(split_part(fmt, ' ', 1) in coalesce(proj.format, '')) > 0 then
      raise exception 'format_included';
    end if;
    if coalesce(proj.duration_seconds, 0) <= 0 then
      raise exception 'invalid_length';
    end if;
    cost_s := least(proj.duration_seconds, greatest(balance, 0));
    cost_c := (proj.duration_seconds - cost_s) * 1190;
    details := jsonb_build_object('format', fmt, 'bought', proj.duration_seconds - cost_s);

  elsif p_kind = 'revision' then
    if proj.status not in ('scripting', 'production', 'review') then
      raise exception 'not_allowed_now';
    end if;
    cost_c := 4900;
    details := jsonb_build_object('from', proj.revisions_total, 'to', proj.revisions_total + 1);

  else
    raise exception 'invalid_kind';
  end if;

  if cost_c = 0 and cost_s = 0 and p_kind <> 'deadline' then
    raise exception 'invalid_request';
  end if;

  insert into public.project_requests (project_id, user_id, kind, details, cost_seconds, cost_cents, status)
  values (p_project, uid, p_kind, details, cost_s, cost_c, case when cost_c > 0 then 'awaiting_payment' else 'requested' end)
  returning * into req;

  if cost_s > 0 then
    insert into public.credit_ledger (user_id, seconds, kind, project_id, note)
    values (uid, -cost_s, 'spend', p_project, 'Change request (' || p_kind || '): ' || left(proj.title, 150));
  end if;

  return to_jsonb(req);
end;
$$;
revoke all on function public.request_project_change(uuid, text, jsonb) from public, anon;
grant execute on function public.request_project_change(uuid, text, jsonb) to authenticated;
