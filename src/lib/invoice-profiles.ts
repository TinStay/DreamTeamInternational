import type Stripe from "stripe";
import { BRAND_NAME, LEGAL_NAME_BG, LEGAL_NAME_FULL, LEGAL_UIC, LEGAL_VAT } from "@/lib/brand";

/**
 * The three kinds of invoice DT A I issues (`STRIPE_SETUP.md` §7a, drafted from the company's own invoices on 08-11-2026 -
 * **the accountant still has to confirm the wording and the rules**):
 *
 * - `bg` - a client in Bulgaria: in Bulgarian, 20% VAT, the company named in Cyrillic.
 * - `intl_zero` - a company outside Bulgaria that gave its tax ID at checkout: 0% VAT under чл. 21, ал. 2 ЗДДС
 *   (Fiverr / Israel, MindGuard / Switzerland), plus the reverse-charge line for an EU business.
 * - `intl_vat` - a person (or a company with no VAT number) in another EU country: Bulgarian VAT, no exemption line.
 * - `third_person` - a person outside the EU: no VAT under чл. 21, ал. 6 ЗДДС.
 *
 * The rules are the accountant's table of 11-11-2026 ("ДДС по клиенти"): Bulgaria 20%; an EU company with a VAT number
 * none (чл. 21, ал. 2, reverse charge); an EU company without one and an EU person 20%; a company outside the EU none
 * (чл. 21, ал. 2); **a person outside the EU none (чл. 21, ал. 6)**. Stripe Tax would charge that last one 20% (video
 * production is a general service, tax code `txcd_20030000`), so the customer is marked `tax_exempt: exempt`
 * (`applyInvoiceProfile`) - and unmarked again if their country becomes an EU one.
 *
 * Stripe's invoice templates can only be made in the Dashboard, so the same texts are written onto the **Stripe customer**
 * (`invoice_settings.footer` / `custom_fields`, `preferred_locales`) once their country is known. Every invoice for that
 * customer - a site payment, a renewal, one the team sends, one made by hand in the Dashboard - then carries them.
 */
export type InvoiceProfileKey = "bg" | "intl_zero" | "intl_vat" | "third_person";

/** Set on a customer this module made tax-exempt itself, so it only ever undoes its own mark (never the team's). */
export const AUTO_EXEMPT_KEY = "auto_tax_exempt";

/** EU member states (ISO 3166-1 alpha-2), Bulgaria included. */
export const EU_COUNTRIES = new Set([
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU", "IE", "IT",
  "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
]);

/** Which invoice a client gets, from their billing country and whether they gave a tax ID; `null` while the country is unknown. */
export function invoiceProfileFor(country: string | null | undefined, hasTaxId: boolean, companyAbroad = false): InvoiceProfileKey | null {
  const code = (country ?? "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  if (code === "BG") return "bg";
  if (companyAbroad || hasTaxId) return "intl_zero";
  return EU_COUNTRIES.has(code) ? "intl_vat" : "third_person";
}

/** The bank line under every invoice. The IBAN is read from the environment only - it is never written in the code. */
export type BankDetails = { name: string; iban: string; bic: string };

export function bankDetails(env: Record<string, string | undefined> = process.env): BankDetails | null {
  const iban = env.INVOICE_BANK_IBAN?.replace(/\s+/g, "").toUpperCase();
  if (!iban || !/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban)) return null;
  return { name: env.INVOICE_BANK_NAME?.trim() || "Bank DSK", iban, bic: env.INVOICE_BANK_BIC?.trim() || "STSABGSF" };
}

/**
 * How an order's invoice is paid: by **bank transfer** to the account above (the owner, 22-12-2026: start without card
 * payments) - our own email carries the invoice and the bank details, and the team marks it paid
 * (`/api/team/invoices/paid`). With no account set, no order is taken (`canInvoice`): the client could not pay it.
 * `INVOICE_PAY_BY=link` brings Stripe's own email with its pay link back.
 */
export const invoicePayBy = (env: Record<string, string | undefined> = process.env): "bank" | "link" => (env.INVOICE_PAY_BY === "link" ? "link" : "bank");

/** Whether an order can be invoiced now: a bank-transfer invoice needs our account on it. */
export const canInvoice = (env: Record<string, string | undefined> = process.env): boolean => invoicePayBy(env) === "link" || bankDetails(env) !== null;

export type InvoiceSettings = {
  footer: string;
  customFields: { name: string; value: string }[];
  locales: string[];
};

const BG_ADDRESS = "ул. „Николай Коперник“ № 27-29, ет. 2, офис 17, ж.к. „Гео Милев“, 1574 София";
const EN_ADDRESS = "27-29 Nikolay Kopernik St, floor 2, office 17, 1574 Sofia, Bulgaria";

/**
 * The footer, the header fields (at most four - Stripe's limit) and the language for one kind of invoice.
 *
 * Every invoice names the seller twice, on two lines of its own (the owner, 23-12-2026): the **legal name** and the
 * **trading name** - Stripe's own heading and seller block only print the account's trading name. A company that pays no
 * VAT also needs its reason and its number up there, so its date of supply moves to the first line of the footer; the
 * reverse charge stands with the reason. (Payment terms are gone: Stripe prints the due date itself.)
 */
export function invoiceSettingsFor(key: InvoiceProfileKey, country: string | null | undefined, bank: BankDetails | null, companyNumber = ""): InvoiceSettings {
  const number = companyNumber.slice(0, 140);
  if (key === "bg") {
    const bankLine = bank ? ` · Банка: ${bank.name} · IBAN: ${bank.iban} · BIC: ${bank.bic}` : "";
    return {
      footer: `${LEGAL_NAME_BG} · ЕИК ${LEGAL_UIC} · ДДС № ${LEGAL_VAT} · МОЛ: Стоян Янчев Янчев · ${BG_ADDRESS}${bankLine}`,
      customFields: [
        { name: "Юридическо име", value: LEGAL_NAME_BG },
        { name: "Търговско име", value: BRAND_NAME },
        { name: "Дата на данъчно събитие", value: "Датата на издаване" },
        ...(number ? [{ name: "ЕИК на получателя", value: number }] : []),
      ],
      locales: ["bg", "en"],
    };
  }
  const bankLine = bank ? ` · Bank: ${bank.name} · IBAN: ${bank.iban} · BIC/SWIFT: ${bank.bic}` : "";
  const seller = `${LEGAL_NAME_FULL} · UIC ${LEGAL_UIC} · VAT ${LEGAL_VAT} · ${EN_ADDRESS}${bankLine}`;
  const names = [
    { name: "Legal name", value: LEGAL_NAME_FULL },
    { name: "Trading name", value: BRAND_NAME },
  ];
  const rest: { name: string; value: string }[] = [];
  if (key === "intl_zero") {
    const reverse = EU_COUNTRIES.has((country ?? "").toUpperCase()) ? "; reverse charge, Art. 196 Directive 2006/112/EC" : "";
    rest.push({ name: "VAT", value: `0% - Art. 21, para. 2 of the Bulgarian VAT Act${reverse}` });
  }
  if (key === "third_person") rest.push({ name: "VAT", value: "0% - Art. 21, para. 6 of the Bulgarian VAT Act" });
  // Stripe prints an EU VAT number itself; the client's own company number goes in the header.
  if (number) rest.push({ name: "Client company no.", value: number });
  const dateFits = names.length + rest.length < 4;
  return {
    footer: dateFits ? seller : `Date of supply: same as the invoice date\n${seller}`,
    customFields: [...names, ...(dateFits ? [{ name: "Date of supply", value: "Same as the invoice date" }] : []), ...rest],
    locales: ["en"],
  };
}

/**
 * Writes the right invoice texts onto a Stripe customer, from the billing address and tax IDs Stripe holds for them.
 * Returns the kind applied, or `null` while their country is unknown (their invoices then keep the plain footer).
 * Never throws: a failure only means the next invoice carries the plain footer.
 */
export async function applyInvoiceProfile(stripe: Stripe, customerId: string): Promise<InvoiceProfileKey | null> {
  try {
    const found = await stripe.customers.retrieve(customerId, { expand: ["tax_ids"] });
    if ("deleted" in found && found.deleted) return null;
    const customer = found as Stripe.Customer;
    // A company saved on the account page invoices from its own country, whatever address the card was paid from.
    const country = customer.metadata?.company_country || customer.address?.country || null;
    const hasTaxId = (customer.tax_ids?.data.length ?? 0) > 0;
    // A customer the team marked reverse-charge in Stripe counts as a company abroad too.
    const companyAbroad = customer.tax_exempt === "reverse";
    const key = invoiceProfileFor(country, hasTaxId, companyAbroad);
    if (!key) return null;
    const settings = invoiceSettingsFor(key, country, bankDetails(), customer.metadata?.company_number ?? "");
    const current = customer.invoice_settings;
    // A person outside the EU pays no VAT: the customer is marked exempt, and unmarked when that stops being true.
    const autoExempt = customer.metadata?.[AUTO_EXEMPT_KEY] === "true";
    const exempt: { tax_exempt?: "exempt" | "none"; flag?: string } =
      key === "third_person"
        ? customer.tax_exempt === "exempt" ? {} : { tax_exempt: "exempt", flag: "true" }
        : autoExempt && customer.tax_exempt === "exempt" ? { tax_exempt: "none", flag: "" } : {};
    const same =
      !exempt.tax_exempt &&
      customer.metadata?.invoice_profile === key &&
      current?.footer === settings.footer &&
      JSON.stringify(current?.custom_fields ?? []) === JSON.stringify(settings.customFields);
    if (!same) {
      await stripe.customers.update(customerId, {
        preferred_locales: settings.locales,
        invoice_settings: { footer: settings.footer, custom_fields: settings.customFields },
        ...(exempt.tax_exempt ? { tax_exempt: exempt.tax_exempt } : {}),
        metadata: { invoice_profile: key, ...(exempt.flag !== undefined ? { [AUTO_EXEMPT_KEY]: exempt.flag } : {}) },
      });
    }
    return key;
  } catch {
    return null;
  }
}
