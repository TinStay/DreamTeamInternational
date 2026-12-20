-- Invoice numbers in three series (src/lib/invoice-numbers.ts): 02 Bulgaria, 03 the rest of the EU, 04 everywhere else.
-- One row per series and Stripe mode ("live-02", "test-02", ...); `next_invoice_number()` locks the row, adds one and
-- returns it, so two invoices can never get the same number. Only the server (service role) may call it.

create table if not exists public.invoice_counters (
  series text primary key check (series ~ '^(live|test)-0[234]$'),
  last_number bigint not null default 0 check (last_number >= 0),
  updated_at timestamptz not null default now()
);

alter table public.invoice_counters enable row level security;
revoke all on public.invoice_counters from anon, authenticated;

create or replace function public.next_invoice_number(p_series text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  n bigint;
begin
  if p_series !~ '^(live|test)-0[234]$' then
    raise exception 'invalid_series';
  end if;
  insert into public.invoice_counters (series, last_number)
  values (p_series, 1)
  on conflict (series) do update
    set last_number = public.invoice_counters.last_number + 1, updated_at = now()
  returning last_number into n;
  if n > 99999999 then
    raise exception 'series_full';
  end if;
  return n;
end;
$$;

revoke all on function public.next_invoice_number(text) from public, anon, authenticated;
grant execute on function public.next_invoice_number(text) to service_role;
