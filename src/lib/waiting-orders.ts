/**
 * An order whose invoice is out and not yet paid: the row is `pending` and carries a Stripe **invoice** id (`in_...` -
 * a Checkout session's is `cs_...`, and an order that never got its invoice is `failed`). It leaves the list by itself:
 * the webhook marks it `paid`, and the daily clean-up or a new plan order marks it `expired` when the invoice is voided.
 * The client sees it on Your Projects and in the side menu, the team on the admin dashboard - so nobody has to guess
 * whether a transfer is still expected (the owner, 30-12-2026).
 */
export type WaitingOrder = { id: string; userId: string; planKey: string; oneTime: boolean; seconds: number; createdAt: string };

type Row = Record<string, unknown>;

export const isWaitingInvoice = (row: Row) => row.status === "pending" && String(row.stripe_session_id ?? "").startsWith("in_");

/** The waiting orders among `rows`, newest first. */
export function waitingFromRows(rows: Row[] | null | undefined): WaitingOrder[] {
  return (rows ?? [])
    .filter(isWaitingInvoice)
    .map((r) => ({
      id: String(r.id),
      userId: String(r.user_id ?? ""),
      planKey: String(r.plan_key ?? ""),
      oneTime: r.purchase_type === "one_time",
      seconds: Number(r.seconds) || 0,
      createdAt: String(r.created_at ?? ""),
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** How many invoices each client still has to pay, by user id (the admin dashboard). */
export function waitingByUser(orders: WaitingOrder[]): Map<string, number> {
  const count = new Map<string, number>();
  for (const o of orders) count.set(o.userId, (count.get(o.userId) ?? 0) + 1);
  return count;
}

/** The columns `waitingFromRows` reads. */
export const WAITING_ORDER_COLUMNS = "id, user_id, plan_key, purchase_type, seconds, created_at, status, stripe_session_id";
