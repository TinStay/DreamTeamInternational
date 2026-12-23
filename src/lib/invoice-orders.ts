import type Stripe from "stripe";
import { INVOICE_FOOTER, lineTax, taxEnabled } from "@/lib/stripe-tax";
import { prepareInvoiceDraft, requireVat } from "@/lib/invoice-numbers";
import { toBulgarianLine, toBulgarianMemo } from "@/lib/invoice-language";
import { bankDetails, invoicePayBy } from "@/lib/invoice-profiles";
import { emailInvoice, emailTeamNewOrder } from "@/lib/email/invoice-email";
import { hasLiveSubscription } from "@/lib/subscriptions";

/**
 * Orders paid **by invoice** (`purchaseFlow() === "invoice"`, `lib/stripe.ts`): instead of opening Stripe's Checkout from
 * the site, the order becomes a Stripe invoice that Stripe emails to the client; they pay it from the link in the email
 * (Stripe's hosted invoice page, with the payment methods set in the Dashboard), and the webhook's `invoice.paid` does
 * the rest - video seconds for a pack, the request for a paid change, and for a plan its first period **and** the
 * subscription itself (`startInvoicedSubscription`), which then sends an invoice every period.
 *
 * Every such invoice carries `flow: "invoice"` in its metadata. That is what tells it apart from the invoice a Checkout
 * payment issues with the same metadata (which is credited from its checkout session, never from the invoice).
 */
export const INVOICE_FLOW = "invoice";

/** Days a client has to pay an order's invoice (and each renewal's). */
export const INVOICE_DUE_DAYS = 7;

export const isInvoiceOrder = (m: Stripe.Metadata | null | undefined) => m?.flow === INVOICE_FLOW;

export type OrderInvoice = {
  customer: string;
  amountCents: number;
  /** Dollars unless the client is in the European Union (`currencyForCountry`). */
  currency?: "usd" | "eur";
  /** The invoice's one line. */
  line: string;
  /** The memo above the lines (what happens next, the renewal). */
  memo?: string;
  metadata: Stripe.MetadataParam;
  /** The customer already carries their invoice texts (`lib/invoice-profiles.ts`). */
  profiled: boolean;
  /** A client in Bulgaria: the line and the memo are written in Bulgarian (`lib/invoice-language.ts`). */
  bulgarian?: boolean;
};

/** Writes, finalizes and emails one order's invoice (in the order's currency, before tax; Stripe Tax on top when it is on). */
export async function sendOrderInvoice(stripe: Stripe, order: OrderInvoice): Promise<Stripe.Invoice> {
  const tax = lineTax();
  const currency = order.currency ?? "usd";
  const invoice = await stripe.invoices.create({
    customer: order.customer,
    currency,
    collection_method: "send_invoice",
    days_until_due: INVOICE_DUE_DAYS,
    automatic_tax: { enabled: taxEnabled() },
    pending_invoice_items_behavior: "exclude",
    ...(order.profiled ? {} : { footer: INVOICE_FOOTER }),
    ...(order.memo ? { description: order.bulgarian ? toBulgarianMemo(order.memo) : order.memo } : {}),
    metadata: { ...order.metadata, flow: INVOICE_FLOW },
  });
  await stripe.invoiceItems.create({
    customer: order.customer,
    invoice: invoice.id,
    currency,
    amount: order.amountCents,
    description: order.bulgarian ? toBulgarianLine(order.line) : order.line,
    ...tax.taxBehavior,
    ...tax.taxCode,
  });
  // The tax base and the VAT in euro on an invoice in dollars, then its number in our series (`lib/invoice-numbers.ts`).
  await requireVat(stripe, invoice.id ?? "");
  await prepareInvoiceDraft(stripe, invoice.id ?? "");
  const finalized = await stripe.invoices.finalizeInvoice(invoice.id ?? "");
  // Paid by bank transfer: our own email with the PDF and the bank details. If it cannot go out, Stripe's email does -
  // the bank account is in the invoice's footer too, so the client is never left without an invoice.
  const bank = invoicePayBy() === "bank" ? bankDetails() : null;
  const sent = bank && (await emailInvoice(finalized, bank)).ok ? finalized : await stripe.invoices.sendInvoice(finalized.id ?? "");
  // A transfer is matched by hand, so the team has to know there is one to look for.
  if (bank) await emailTeamNewOrder(finalized, order.line);
  return sent;
}

/**
 * Voids the customer's unpaid order invoices that `match` - ordering a plan again replaces the invoice still waiting,
 * so a client can never pay for two. Returns the order ids they carried. Never throws.
 */
export async function voidOpenOrderInvoices(stripe: Stripe, customer: string, match: (m: Stripe.Metadata) => boolean): Promise<string[]> {
  const orders: string[] = [];
  try {
    const open = await stripe.invoices.list({ customer, status: "open", limit: 30 });
    for (const inv of open.data) {
      const m = inv.metadata ?? {};
      if (!isInvoiceOrder(m) || !match(m) || !inv.id) continue;
      await stripe.invoices.voidInvoice(inv.id);
      if (m.order_id) orders.push(m.order_id);
    }
  } catch {
    /* the new invoice still goes out */
  }
  return orders;
}

/** Whether an order invoice that `match`es is still waiting for its payment. Throws when Stripe cannot be read. */
export async function hasOpenOrderInvoice(stripe: Stripe, customer: string, match: (m: Stripe.Metadata) => boolean): Promise<boolean> {
  const open = await stripe.invoices.list({ customer, status: "open", limit: 100 });
  return open.data.some((inv) => isInvoiceOrder(inv.metadata ?? {}) && match(inv.metadata ?? {}));
}

/** Days past an order invoice's due date before the daily job voids it (`voidOverdueOrderInvoices`). */
export const INVOICE_GRACE_DAYS = 3;

/**
 * The daily clean-up (`/api/cron/void-overdue-invoices`): voids every order invoice the site sent (`flow: "invoice"`)
 * that is still unpaid `INVOICE_GRACE_DAYS` after its due date, so a forgotten order does not stay payable for good -
 * the client simply orders again. Its order turns `expired` (the webhook's `invoice.voided` does the same). Never
 * touches an invoice the team sent by hand, a subscription renewal (Stripe's own past-due settings handle those) or one
 * that is partly paid. Returns the invoices voided; one that fails is skipped, the rest still go.
 */
export async function voidOverdueOrderInvoices(
  stripe: Stripe,
  now = new Date(),
  onVoided?: (invoice: { id: string; orderId: string | null; requestId: string | null }) => Promise<void>,
): Promise<string[]> {
  const cutoff = Math.floor(now.getTime() / 1000) - INVOICE_GRACE_DAYS * 86_400;
  const voided: string[] = [];
  let seen = 0;
  for await (const inv of stripe.invoices.list({ status: "open", collection_method: "send_invoice", due_date: { lt: cutoff }, limit: 100 })) {
    if (++seen > 1000) break;
    const m = inv.metadata ?? {};
    if (!inv.id || !isInvoiceOrder(m) || inv.parent?.type === "subscription_details" || (inv.amount_paid ?? 0) > 0) continue;
    if (!inv.due_date || inv.due_date >= cutoff) continue;
    try {
      await stripe.invoices.voidInvoice(inv.id);
    } catch {
      continue;
    }
    voided.push(inv.id);
    await onVoided?.({ id: inv.id, orderId: m.order_id || null, requestId: m.purchase_type === "project_request" ? m.request_id || null : null }).catch(() => undefined);
  }
  return voided;
}

/** The Stripe product a plan's subscription is priced on (`kb_plan_<key>`), created on first use. */
export async function planProduct(stripe: Stripe, planKey: string, name: string): Promise<string> {
  const id = `kb_plan_${planKey}`;
  const tax = lineTax();
  const found = await stripe.products.retrieve(id).catch(() => null);
  if (found && !("deleted" in found && found.deleted)) return found.id;
  const created = await stripe.products.create({ id, name: `Keplerbay - ${name}`, ...tax.taxCode }).catch(async () => stripe.products.retrieve(id));
  return created.id;
}

/**
 * One period from `from`, less an hour: Stripe refuses an anchor later than the plan's next natural billing date. A day
 * the next month does not have is the month's last one, as Stripe counts it (31 January -> 28 February): a plain
 * `setUTCMonth(+1)` rolled over into March, Stripe refused the anchor and the paid plan never started.
 */
export function nextPeriodAnchor(interval: "month" | "year", from = new Date()): number {
  const months = interval === "year" ? 12 : 1;
  const next = new Date(from);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(from.getUTCDate(), lastDay));
  return Math.floor(next.getTime() / 1000) - 3600;
}

/**
 * A plan's first invoice was paid: starts the subscription itself. It bills **by invoice** (`send_invoice`) from the next
 * period on - the period just paid is not billed again (`billing_cycle_anchor` a period ahead, no proration) - and carries
 * the plan's metadata, so each paid renewal adds its seconds like any subscription. **Once per invoice**: Stripe sends an
 * event more than once, so the subscription this invoice already started is returned as it is (found on the customer by
 * `first_invoice`), and the request itself is the same every time (the period is counted from when the invoice was paid)
 * under one idempotency key. Never a second plan for a client who already has a live one. Returns the subscription's id,
 * or `null` when none was started.
 */
export async function startInvoicedSubscription(stripe: Stripe, invoice: { id: string; customer: string; metadata: Stripe.Metadata; paidAt?: number | null }, planName: string): Promise<string | null> {
  const m = invoice.metadata;
  const amount = Number.parseInt(m.amount_cents ?? "", 10);
  const interval = m.billing === "annual" ? "year" : "month";
  if (!m.user_id || !m.plan_key || !amount || amount <= 0) return null;
  const existing = await stripe.subscriptions.list({ customer: invoice.customer, status: "all", limit: 30 });
  const started = existing.data.find((sub) => sub.metadata?.first_invoice === invoice.id);
  if (started) return started.id;
  if (await hasLiveSubscription(stripe, m.user_id)) return null;
  const product = await planProduct(stripe, m.plan_key, planName);
  const tax = lineTax();
  const subscription = await stripe.subscriptions.create(
    {
      customer: invoice.customer,
      collection_method: "send_invoice",
      days_until_due: INVOICE_DUE_DAYS,
      billing_cycle_anchor: nextPeriodAnchor(interval, invoice.paidAt ? new Date(invoice.paidAt * 1000) : new Date()),
      proration_behavior: "none",
      automatic_tax: { enabled: taxEnabled() },
      items: [{ price_data: { currency: m.currency === "eur" ? "eur" : "usd", unit_amount: amount, recurring: { interval }, product, ...tax.taxBehavior } }],
      metadata: {
        user_id: m.user_id,
        plan_key: m.plan_key,
        seconds: m.seconds ?? "",
        purchase_type: "subscription",
        billing: m.billing ?? "monthly",
        ...(m.order_id ? { order_id: m.order_id } : {}),
        flow: INVOICE_FLOW,
        first_invoice: invoice.id,
      },
    },
    { idempotencyKey: `sub-from-${invoice.id}` },
  );
  return subscription.id;
}
