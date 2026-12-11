import type Stripe from "stripe";

/**
 * The euro line on an invoice in another currency. Bulgarian VAT law lets an invoice be in any currency as long as the
 * **tax base and the VAT are also stated in euro** (чл. 114 ЗДДС), converted at the **last exchange rate the European
 * Central Bank published when the tax became chargeable** (чл. 26 ЗДДС, in force since the euro, 01-01-2026). Our tax
 * event is the invoice date, so the rate is the one in the ECB's daily feed at the moment the invoice is written.
 *
 * The line goes at the end of the invoice's footer (after the company line the customer's invoice profile set) and the
 * numbers are kept in the invoice's metadata (`eur_rate`, `eur_rate_date`, `eur_tax_base`, `eur_vat`) for the
 * accountant's exports. The wording is ours - **the accountant still has to confirm it**.
 */
export type EcbRate = { /** Units of the currency for one euro. */ rate: number; /** The ECB's date for it, `yyyy-mm-dd`. */ date: string };

const ECB_DAILY = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
let cached: { at: number; xml: string } | null = null;

/** Reads one currency's rate out of the ECB's daily reference-rate file. */
export function parseEcbRate(xml: string, currency: string): EcbRate | null {
  const date = xml.match(/<Cube\s+time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1];
  const rate = Number(xml.match(new RegExp(`currency=['"]${currency.toUpperCase()}['"]\\s+rate=['"]([0-9.]+)['"]`))?.[1]);
  return date && Number.isFinite(rate) && rate > 0 ? { rate, date } : null;
}

/** The last rate the ECB published for a currency (kept for half an hour); `null` when it cannot be read. */
export async function ecbRate(currency: string, now = Date.now()): Promise<EcbRate | null> {
  if (!/^[a-z]{3}$/i.test(currency)) return null;
  try {
    if (!cached || now - cached.at > 30 * 60_000) {
      const res = await fetch(ECB_DAILY, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!res.ok) return null;
      cached = { at: now, xml: await res.text() };
    }
    return parseEcbRate(cached.xml, currency);
  } catch {
    return null;
  }
}

const money = (cents: number, bulgarian: boolean) => {
  const text = (cents / 100).toFixed(2);
  return bulgarian ? text.replace(".", ",") : text;
};
const displayDate = (iso: string) => iso.split("-").reverse().join("-");

/** Minor units converted to euro cents at the ECB's rate. */
export const toEurCents = (minor: number, rate: number) => Math.round(minor / rate);

/** The footer line itself: Bulgarian on a Bulgarian client's invoice, both languages on every other. */
export function eurLine(amounts: { baseMinor: number; vatMinor: number; currency: string }, ecb: EcbRate, bulgarian: boolean): string {
  const code = amounts.currency.toUpperCase();
  const base = money(toEurCents(amounts.baseMinor, ecb.rate), bulgarian);
  const vat = money(toEurCents(amounts.vatMinor, ecb.rate), bulgarian);
  const rate = bulgarian ? String(ecb.rate).replace(".", ",") : String(ecb.rate);
  const date = displayDate(ecb.date);
  if (bulgarian) return `Равностойност в евро (чл. 26 ЗДДС): данъчна основа ${base} EUR · ДДС ${vat} EUR · курс на ЕЦБ от ${date}: 1 EUR = ${rate} ${code}`;
  return `Equivalent in euro / Равностойност в евро (чл. 26 ЗДДС): tax base / данъчна основа EUR ${base} · VAT / ДДС EUR ${vat} · ECB rate of / курс на ЕЦБ от ${date}: EUR 1 = ${code} ${rate}`;
}

/**
 * Adds the euro line to a **draft** invoice that is not in euro: once its lines (and Stripe Tax) are on it, before it is
 * finalized. An invoice already in euro, one that already carries the line, or a finalized one is left alone. Returns
 * whether the line is on the invoice. Never throws - an invoice still goes out when the ECB cannot be read (the
 * accountant then adds the rate by hand; `eur_rate` missing in the metadata marks it).
 */
export async function addEurEquivalent(stripe: Stripe, invoiceId: string): Promise<boolean> {
  try {
    const invoice = await stripe.invoices.retrieve(invoiceId, { expand: ["customer"] });
    if (invoice.currency === "eur" || invoice.metadata?.eur_rate) return true;
    if (invoice.status !== "draft") return false;
    const ecb = await ecbRate(invoice.currency);
    if (!ecb) return false;
    const total = invoice.total ?? 0;
    const baseMinor = invoice.total_excluding_tax ?? invoice.subtotal ?? total;
    const vatMinor = Math.max(0, total - baseMinor);
    const customer = typeof invoice.customer === "object" && invoice.customer && !("deleted" in invoice.customer && invoice.customer.deleted) ? (invoice.customer as Stripe.Customer) : null;
    const bulgarian = customer?.metadata?.invoice_profile === "bg";
    const line = eurLine({ baseMinor, vatMinor, currency: invoice.currency }, ecb, bulgarian);
    const footer = [invoice.footer ?? customer?.invoice_settings?.footer ?? "", line].filter(Boolean).join("\n");
    await stripe.invoices.update(invoiceId, {
      footer: footer.slice(0, 5000),
      metadata: { eur_rate: String(ecb.rate), eur_rate_date: ecb.date, eur_tax_base: String(toEurCents(baseMinor, ecb.rate)), eur_vat: String(toEurCents(vatMinor, ecb.rate)) },
    });
    return true;
  } catch {
    return false;
  }
}
