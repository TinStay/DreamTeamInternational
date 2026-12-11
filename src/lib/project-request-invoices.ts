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
