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
 */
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
  return NextResponse.json({ voided: voided.length, reminded }, { headers: { "cache-control": "no-store" } });
}
