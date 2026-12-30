import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { voidOverdueOrderInvoices } from "@/lib/invoice-orders";
import { updateOrder } from "@/lib/orders";
import { createAdminClient } from "@/lib/supabase/admin";
import { expireProjectRequest } from "@/lib/project-request-invoices";
import { sendRenewalReminders } from "@/lib/email/renewal-reminders";
import { SITE_URL } from "@/lib/seo";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Vercel's cron calls with `Authorization: Bearer <CRON_SECRET>`; anyone else - or no secret set - is refused. */
function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * `GET` - once a day (`vercel.json` → `crons`): voids the site's order invoices still unpaid three days after their due
 * date and marks their orders "not completed" (`voidOverdueOrderInvoices`, `lib/invoice-orders.ts`); a change request
 * behind such an invoice is cancelled and its video time given back (`expireProjectRequest`). Then it reminds
 * clients whose annual plan renews within 30 days (`sendRenewalReminders`). Returns how many of each.
 *
 * Last, it **reads the database** (`touchDatabase`): Supabase pauses a Free plan project that sees too few queries in a
 * week, and a paused database breaks log-in and the Stripe webhook. On a quiet week the site's own pages may not ask it
 * anything, so the daily job does. It is a help, not a promise - Supabase decides what counts as activity.
 */
/** A few small reads, so a quiet week still counts as activity. Never throws, and gives up after five seconds. */
async function touchDatabase(admin: ReturnType<typeof createAdminClient>): Promise<boolean> {
  if (!admin) return false;
  try {
    const signal = AbortSignal.timeout(5000);
    const reads = await Promise.all([
      admin.from("portfolio_videos").select("id", { count: "exact", head: true }).abortSignal(signal),
      admin.from("profiles").select("id", { count: "exact", head: true }).abortSignal(signal),
      admin.from("projects").select("id", { count: "exact", head: true }).abortSignal(signal),
    ]);
    return reads.every((r) => !r.error);
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ voided: 0 });
  const admin = createAdminClient();
  const voided = await voidOverdueOrderInvoices(stripe, new Date(), async ({ orderId, requestId }) => {
    await updateOrder(orderId, { status: "expired" });
    // A change request whose invoice lapsed is closed too, and any video time it took goes back to the client.
    if (requestId && admin) await expireProjectRequest(admin, requestId);
  });
  // A problem with the reminders must not look like a failed clean-up.
  const reminded = await sendRenewalReminders(stripe, new Date(), SITE_URL).catch((err) => {
    console.error("renewal reminders failed", err);
    return 0;
  });
  const database = await touchDatabase(admin);
  return NextResponse.json({ voided: voided.length, reminded, database }, { headers: { "cache-control": "no-store" } });
}
