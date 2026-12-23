import type Stripe from "stripe";
import { EU_COUNTRIES } from "@/lib/invoice-profiles";
import { KEEP_TAX_ID } from "@/lib/stripe-customers";

/**
 * A client's company, entered on their account page (`business-details-card.tsx`) **before** they order - the only way
 * Stripe can know a buyer is a company where it has no tax ID to ask for at checkout (the US, for one: an EIN does not
 * change Stripe Tax; only a reverse-charge customer does, checked 08-11-2026).
 *
 * Every company gives its **company number** (the one it is registered under, any format); in the EU it can add its **VAT
 * number**, always optional (the owner, 23-12-2026). The VAT follows the accountant's table ("ДДС по клиенти"):
 *
 * - In Bulgaria: 20%, with or without a VAT number.
 * - In the EU outside Bulgaria: none with a VAT number - Stripe reverses it itself; 20% without one.
 * - Outside the EU: none - the customer becomes `tax_exempt: reverse` (чл. 21, ал. 2 ЗДДС).
 *
 * Saving also keeps the details for the next checkouts (`keep_tax_id`); removing them puts the customer back to "asked
 * every time" and taxed as a person until they say otherwise.
 */
export type CompanyInput = { name: string; country: string; number: string; vat: string };
export type CompanyError = "invalid_name" | "invalid_country" | "invalid_number" | "invalid_vat";

export const COMPANY_NUMBER_KEY = "company_number";
export const COMPANY_COUNTRY_KEY = "company_country";

const NUMBER = /^[A-Za-z0-9 .\-/]{3,40}$/;

export function parseCompany(raw: unknown): CompanyInput | CompanyError {
  const b = (raw ?? {}) as Record<string, unknown>;
  const name = typeof b.name === "string" ? b.name.trim().replace(/\s+/g, " ") : "";
  const country = typeof b.country === "string" ? b.country.trim().toUpperCase() : "";
  const text = (value: unknown) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "");
  const number = text(b.number);
  // Only the EU has VAT numbers Stripe can act on; anything sent for another country is dropped.
  const vat = EU_COUNTRIES.has(country) ? text(b.vat) : "";
  if (name.length < 2 || name.length > 120) return "invalid_name";
  if (!/^[A-Z]{2}$/.test(country)) return "invalid_country";
  if (!NUMBER.test(number)) return "invalid_number";
  if (vat && !NUMBER.test(vat)) return "invalid_vat";
  return { name, country, number, vat };
}

/** An EU VAT number with its country prefix (a German `123456789` becomes `DE123456789`; Greece uses `EL`). */
export function euVatValue(country: string, number: string): string {
  const prefix = country === "GR" ? "EL" : country;
  const compact = number.replace(/[\s.\-/]/g, "").toUpperCase();
  return compact.startsWith(prefix) ? compact : `${prefix}${compact}`;
}

/** Writes the company onto the Stripe customer. Throws `invalid_vat` when Stripe refuses an EU VAT number. */
export async function saveCompany(stripe: Stripe, customerId: string, company: CompanyInput): Promise<void> {
  const ids = await stripe.customers.listTaxIds(customerId, { limit: 20 });
  for (const id of ids.data) await stripe.customers.deleteTaxId(customerId, id.id);
  const inEu = EU_COUNTRIES.has(company.country);
  if (inEu && company.vat) {
    try {
      await stripe.customers.createTaxId(customerId, { type: "eu_vat", value: euVatValue(company.country, company.vat) });
    } catch {
      throw new Error("invalid_vat");
    }
  }
  await stripe.customers.update(customerId, {
    name: company.name,
    // Outside the EU Stripe has no tax ID to go on, so the customer itself is marked reverse-charge: no VAT.
    tax_exempt: inEu ? "none" : "reverse",
    metadata: { [KEEP_TAX_ID]: "true", [COMPANY_NUMBER_KEY]: company.number, [COMPANY_COUNTRY_KEY]: company.country },
  });
}

/** Removes the company: no tax IDs, taxed as a person, asked "business or person" on every checkout again. */
export async function removeCompany(stripe: Stripe, customerId: string): Promise<void> {
  const ids = await stripe.customers.listTaxIds(customerId, { limit: 20 });
  for (const id of ids.data) await stripe.customers.deleteTaxId(customerId, id.id);
  await stripe.customers.update(customerId, { tax_exempt: "none", metadata: { [KEEP_TAX_ID]: "", [COMPANY_NUMBER_KEY]: "", [COMPANY_COUNTRY_KEY]: "" } });
}
