import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { EU_COUNTRIES } from "@/lib/invoice-profiles";
import { addEurEquivalent } from "@/lib/eur-equivalent";
import { addAmountInWords } from "@/lib/amount-in-words";

/**
 * Our own invoice numbers, in three series by where the client is (the owner, 12-12-2026): **02** for clients in
 * Bulgaria, **03** for the rest of the European Union, **04** for every other country. A number is ten digits, as
 * чл. 114 ЗДДС asks - the series and an eight-digit counter that only goes up (`0200000001`, `0300000001`, ...).
 *
 * The counters live in the database (`supabase/invoice-numbers.sql`, `next_invoice_number()` - one row per series,
 * locked while it is read, so two invoices never share a number), apart for Stripe's test mode and live mode. The
 * number is written on the **draft** right before it is finalized. Without the table, or for a client whose country
 * is unknown, the invoice keeps the number Stripe gives it - an invoice is never held back for its number. A number
 * taken for an invoice that then fails to finalize is lost (a gap), which is why it is taken last.
 */
export type InvoiceSeries = "02" | "03" | "04";

/** The series for a client's country; `null` while the country is unknown. */
export function invoiceSeries(country: string | null | undefined): InvoiceSeries | null {
  const code = (country ?? "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  if (code === "BG") return "02";
  return EU_COUNTRIES.has(code) ? "03" : "04";
}

/** `02` + 7 -> `0200000007`. */
export const formatInvoiceNumber = (series: InvoiceSeries, n: number) => `${series}${String(n).padStart(8, "0")}`;

/** Takes the next number of a series; `null` when the database cannot give one. */
export type NumberAllocator = (series: InvoiceSeries, livemode: boolean) => Promise<number | null>;

export const nextInvoiceNumber: NumberAllocator = async (series, livemode) => {
  const admin = createAdminClient();
  if (!admin) return null;
  const { data, error } = await admin.rpc("next_invoice_number", { p_series: `${livemode ? "live" : "test"}-${series}` });
  const n = typeof data === "number" ? data : Number(data);
  return error || !Number.isInteger(n) || n < 1 ? null : n;
};

/**
 * Gives a **draft** invoice its number in our series. One that already has ours (`number_series` in its metadata), a
 * finalized one, or one for a client with no country is left alone. Returns the number, or `null`. Never throws.
 */
export async function assignInvoiceNumber(stripe: Stripe, invoiceId: string, allocate: NumberAllocator = nextInvoiceNumber): Promise<string | null> {
  try {
    const invoice = await stripe.invoices.retrieve(invoiceId, { expand: ["customer"] });
    if (invoice.metadata?.number_series) return invoice.number ?? null;
    if (invoice.status !== "draft") return null;
    const customer = typeof invoice.customer === "object" && invoice.customer && !("deleted" in invoice.customer && invoice.customer.deleted) ? (invoice.customer as Stripe.Customer) : null;
    const series = invoiceSeries(customer?.metadata?.company_country || customer?.address?.country);
    if (!series) return null;
    const n = await allocate(series, Boolean(invoice.livemode));
    if (!n) return null;
    const number = formatInvoiceNumber(series, n);
    await stripe.invoices.update(invoiceId, { number, metadata: { number_series: series } });
    return number;
  } catch {
    return null;
  }
}

/** The error of a draft whose address Stripe Tax cannot place (`requireVat`). */
export const ADDRESS_UNRECOGNIZED = "address_unrecognized";
export const isAddressUnrecognized = (err: unknown) => err instanceof Error && err.message === ADDRESS_UNRECOGNIZED;

/**
 * Refuses a **draft** that must carry Bulgarian VAT and has none: a client in Bulgaria, or one in the EU without a VAT
 * number (the profiles `bg` and `intl_vat`). On 23-12-2026 the first live invoice went out without its 20% because
 * `STRIPE_TAX_ENABLED` was off; with this an order fails instead, before it takes a number. The draft is deleted.
 *
 * And a draft Stripe Tax cannot place (`address_unrecognized`: a US ZIP that does not exist, a Canadian address without
 * its province): Stripe refuses to finalize it, which used to happen after the draft had taken its number - a gap in the
 * series for every try (found 30-12-2026). The client is told to check the address instead.
 */
export async function requireVat(stripe: Stripe, invoiceId: string): Promise<void> {
  const invoice = await stripe.invoices.retrieve(invoiceId, { expand: ["customer"] });
  if (invoice.automatic_tax?.enabled && invoice.automatic_tax.status === "requires_location_inputs") {
    await stripe.invoices.del(invoiceId).catch(() => undefined);
    throw new Error(ADDRESS_UNRECOGNIZED);
  }
  const profile = (invoice.customer as Stripe.Customer | null)?.metadata?.invoice_profile;
  if (profile !== "bg" && profile !== "intl_vat") return;
  const total = invoice.total ?? 0;
  if (total - (invoice.total_excluding_tax ?? total) > 0) return;
  console.error("invoice refused: VAT is missing - check STRIPE_TAX_ENABLED and the Bulgarian registration in Stripe Tax", invoiceId);
  await stripe.invoices.del(invoiceId).catch(() => undefined);
  throw new Error("vat_missing");
}

/**
 * An invoice the site writes itself - an order, a change request, the team's custom one: `prepareInvoiceDraft` runs on it
 * where it is written, once every line is on. The webhook's `invoice.created` arrives while that is still going on, so it
 * must leave these alone: preparing one twice took two numbers of the series (a gap after every order) and could write
 * the total in words before the last line was on (found 23-12-2026).
 */
export const preparedBySite = (m: Stripe.Metadata | null | undefined) => m?.flow === "invoice" || m?.purchase_type === "custom_invoice";

/**
 * Everything a draft needs before it is finalized: its total in words (`lib/amount-in-words.ts`), the euro line on an
 * invoice in another currency (`lib/eur-equivalent.ts`), then its number. Used for the site's order invoices, change requests, the team's custom
 * invoices and - from the `invoice.created` webhook event - renewals and invoices made by hand in Stripe.
 */
export async function prepareInvoiceDraft(stripe: Stripe, invoiceId: string, allocate: NumberAllocator = nextInvoiceNumber): Promise<void> {
  await addAmountInWords(stripe, invoiceId);
  await addEurEquivalent(stripe, invoiceId);
  await assignInvoiceNumber(stripe, invoiceId, allocate);
}
