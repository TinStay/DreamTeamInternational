import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { TeamDashboardView } from "@/components/team-dashboard-view";
import { LOCALES, isLocale, getDictionary } from "@/lib/i18n/config";
import { homePath, loginPath, teamPath } from "@/lib/routes";
import { isTeamUser } from "@/lib/team";
import { projectFromRow } from "@/lib/client-projects";
import { SAMPLE_PROJECTS } from "@/lib/client-projects-sample";
import { clientFromRow, SAMPLE_CLIENTS } from "@/lib/clients";
import { getPortfolioItems } from "@/lib/portfolio-videos-server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/config";
import { WAITING_ORDER_COLUMNS, waitingByUser, waitingFromRows } from "@/lib/waiting-orders";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  // Internal: out of the search index.
  return { title: getDictionary(lang).team.metaTitle, robots: { index: false, follow: false } };
}

/**
 * `/admin` - the admin dashboard (it was `/team`, which redirects here), in its own interface (`AdminShell`): every client's projects and the files they submitted, and (the Clients tab) every client
 * from `client_overview` - `null` when that view is missing (profiles.sql not run). Only accounts with the admin role
 * (supabase/team.sql) get in; anyone else is sent home. Row level security in Supabase enforces it again on the data itself.
 * `?sample=1` shows made-up projects (any signed-in account) to try the page without data.
 */
export default async function TeamPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ sample?: string | string[]; project?: string | string[]; view?: string | string[] }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  if (!supabaseConfigured) redirect(homePath(lang));
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const query = await searchParams;
  const projectId = typeof query.project === "string" && /^[0-9a-f-]{36}$/i.test(query.project) ? query.project : null;
  // Signed out (a team alert opened in another browser): log in, then come straight back to that project.
  if (!auth.user) redirect(loginPath(lang, `${teamPath(lang)}${projectId ? `?project=${projectId}` : ""}`));

  const sample = query.sample === "1";
  // `?view=clients` / `?view=portfolio` opens that list under the status card (Projects otherwise).
  const initialList = query.view === "clients" || query.view === "portfolio" ? query.view : "projects";
  const portfolio = await getPortfolioItems();
  if (sample) return <TeamDashboardView projects={SAMPLE_PROJECTS} clients={SAMPLE_CLIENTS} portfolio={portfolio} sample initialList={initialList} />;

  if (!isTeamUser(auth.user)) redirect(homePath(lang));
  const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
  // How many comments each thread has and who wrote last (a thread whose last word is the client's needs a reply).
  const { data: comments } = await supabase.from("project_comments").select("project_id, is_team, created_at").order("created_at", { ascending: true });
  const thread = new Map<string, { count: number; lastIsTeam: boolean }>();
  for (const c of comments ?? []) {
    const cur = thread.get(c.project_id as string) ?? { count: 0, lastIsTeam: false };
    thread.set(c.project_id as string, { count: cur.count + 1, lastIsTeam: Boolean(c.is_team) });
  }
  const projects = (data ?? []).map((row) => {
    const project = projectFromRow(row as Record<string, unknown>);
    const t = thread.get(project.id);
    return { ...project, commentCount: t?.count ?? 0, awaitingReply: t ? !t.lastIsTeam : false };
  });
  // Every client (team accounts left out), with balance, projects and plan in one row each (supabase/profiles.sql).
  const { data: clientRows, error: clientsError } = await supabase
    .from("client_overview")
    .select("*")
    .eq("is_team", false)
    .order("last_activity", { ascending: false, nullsFirst: false });
  // Orders whose invoice is out and not paid: the bank transfers the team is waiting for, counted per client.
  const { data: pendingOrders } = await supabase.from("orders").select(WAITING_ORDER_COLUMNS).eq("status", "pending");
  const waiting = waitingByUser(waitingFromRows(pendingOrders as Record<string, unknown>[] | null));
  const clients = clientsError ? null : (clientRows ?? []).map((row) => clientFromRow(row as Record<string, unknown>, waiting.get(String((row as { id?: unknown }).id)) ?? 0));
  return <TeamDashboardView projects={projects} clients={clients} portfolio={portfolio} sample={false} initialProjectId={projectId} initialList={initialList} />;
}
