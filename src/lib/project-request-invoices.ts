import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isInvoiceOrder } from "@/lib/invoice-orders";

/**
 * Voids the customer's unpaid change-request invoices that no longer stand for a request waiting to be paid: the request
 * was withdrawn, replaced by a new one (the database cancels the old row), answered, or has a newer invoice. Without
 * this the old invoice stayed payable in the client's inbox, and paying it bought nothing - the webhook finds no request
 * `awaiting_payment` to mark paid. Called when a request is paid for, changed or withdrawn. Returns how many were
 * voided. Never throws.
 */
export async function voidStaleRequestInvoices(stripe: Stripe, admin: SupabaseClient, customer: string): Promise<number> {
  let voided = 0;
  try {
    const open = await stripe.invoices.list({ customer, status: "open", limit: 50 });
    const mine = open.data.filter((inv) => inv.id && isInvoiceOrder(inv.metadata) && inv.metadata?.purchase_type === "project_request" && inv.metadata?.request_id);
    if (mine.length === 0) return 0;
    const ids = [...new Set(mine.map((inv) => inv.metadata?.request_id ?? ""))];
    const { data, error } = await admin.from("project_requests").select("id, status, stripe_session_id").in("id", ids);
    if (error) return 0;
    const rows = new Map((data ?? []).map((row) => [String(row.id), row as { status: string; stripe_session_id: string | null }]));
    for (const inv of mine) {
      const row = rows.get(inv.metadata?.request_id ?? "");
      const current = row && row.status === "awaiting_payment" && (!row.stripe_session_id || row.stripe_session_id === inv.id);
      if (current) continue;
      await stripe.invoices.voidInvoice(inv.id ?? "");
      voided += 1;
    }
  } catch {
    /* whatever was voided stays voided; the next call picks up the rest */
  }
  return voided;
}

/**
 * A change request whose invoice lapsed unpaid (the daily clean-up voided it): the request is cancelled and the video
 * time it took when it was sent goes back to the client - until now those seconds stayed spent until the client
 * withdrew the request themself. **Once**: only a request still `awaiting_payment` is cancelled, and the refund is made
 * for the row that update returns, so a second run finds nothing. Mirrors `cancel_project_request()` (supabase/changes.sql).
 * Returns the seconds given back. Never throws.
 */
export async function expireProjectRequest(admin: SupabaseClient, requestId: string): Promise<number> {
  try {
    const { data, error } = await admin
      .from("project_requests")
      .update({ status: "cancelled", resolved_at: new Date().toISOString() })
      .eq("id", requestId)
      .eq("status", "awaiting_payment")
      .select("user_id, project_id, kind, cost_seconds");
    const row = error ? null : data?.[0];
    const seconds = Number(row?.cost_seconds) || 0;
    if (!row || seconds <= 0) return 0;
    const refund = await admin.from("credit_ledger").insert({ user_id: row.user_id, seconds, kind: "refund", project_id: row.project_id, note: `Change request expired unpaid (${row.kind})` });
    return refund.error ? 0 : seconds;
  } catch {
    return 0;
  }
}
