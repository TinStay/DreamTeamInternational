import { startOfDayInZone, todayIso } from "@/lib/dates";
import type Stripe from "stripe";
import { EU_COUNTRIES } from "@/lib/invoice-profiles";

/**
 * The 10,000 euro limit on sales to EU clients without a VAT number (the accountant's table of 11-11-2026): up to it,
 * those clients are charged Bulgarian VAT; past it, the company has to register and charge the VAT of each client's
 * own country. The limit is one total for all EU countries together, before VAT, per calendar year. The admin
 * dashboard shows the running total (`EuThresholdCard`) so the team sees it coming - nothing is blocked.
 *
 * Counted: invoices of the year that are open or paid (not voided, not drafts), to a client in an EU country other
 * than Bulgaria, that carry VAT - a company with a VAT number pays none (reverse charge) and is not part of the limit.
 * An invoice in dollars counts at the euro tax base its euro line recorded (`lib/eur-equivalent.ts`).
 */
export const EU_THRESHOLD_EUR_CENTS = 1_000_000;

export type EuSalesTotal = {
  year: number;
  /** Euro cents before VAT. */
  totalEurCents: number;
  invoices: number;
  /** Counted invoices in another currency with no euro figure recorded: the real total is higher. */
  missingRate: number;
};

/** One invoice's part of the limit in euro cents; 0 when it does not count, `null` when its euro value is unknown. */
export function thresholdAmount(invoice: Stripe.Invoice): number | null {
  if (invoice.status !== "open" && invoice.status !== "paid") return 0;
  const customer = typeof invoice.customer === "object" && invoice.customer && !("deleted" in invoice.customer && invoice.customer.deleted) ? (invoice.customer as Stripe.Customer) : null;
  const country = (customer?.metadata?.company_country || invoice.customer_address?.country || customer?.address?.country || "").toUpperCase();
  if (country === "BG" || !EU_COUNTRIES.has(country)) return 0;
  const total = invoice.total ?? 0;
  const base = invoice.total_excluding_tax ?? total;
  if (total - base <= 0) return 0;
  if (invoice.currency === "eur") return base;
  const recorded = Number(invoice.metadata?.eur_tax_base);
  return Number.isFinite(recorded) && recorded > 0 ? recorded : null;
}

/** The year's total so far. Reads at most `cap` invoices (newest first). */
export async function euSalesTotal(stripe: Stripe, year = Number(todayIso().slice(0, 4)), cap = 3000): Promise<EuSalesTotal> {
  const result: EuSalesTotal = { year, totalEurCents: 0, invoices: 0, missingRate: 0 };
  // The calendar year as the invoices are dated: in the invoices' own time zone (`INVOICE_TIME_ZONE`).
  const from = Math.floor(startOfDayInZone(year, 1, 1).getTime() / 1000);
  const to = Math.floor(startOfDayInZone(year + 1, 1, 1).getTime() / 1000);
  let read = 0;
  for await (const invoice of stripe.invoices.list({ created: { gte: from, lt: to }, limit: 100, expand: ["data.customer"] })) {
    if (++read > cap) break;
    const amount = thresholdAmount(invoice);
    if (amount === 0) continue;
    result.invoices += 1;
    if (amount === null) result.missingRate += 1;
    else result.totalEurCents += amount;
  }
  return result;
}
