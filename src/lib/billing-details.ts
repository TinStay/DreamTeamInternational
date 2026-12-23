import type Stripe from "stripe";
import { parseAddress, type BillingAddress } from "@/lib/invoices";
import { COMPANY_NUMBER_KEY, parseCompany, removeCompany, saveCompany, type CompanyInput } from "@/lib/company-details";

/**
 * Who an order's invoice is addressed to: the client's name and billing address, entered in the order window
 * (`invoice-order-dialog.tsx`) and saved on their Stripe customer - Stripe Tax works the tax out from the address, and it
 * is printed on the invoice. A **company** saved on the account page (`lib/company-details.ts`) keeps its own name: only
 * the address is taken then.
 */
export type BillingDetails = {
  name: string;
  address: BillingAddress;
  /** Who the order window says is buying: a company (`name` is its name), a person (`null`), or not said (`undefined`). */
  company?: CompanyInput | null;
};

export function parseBillingDetails(raw: unknown): BillingDetails | null {
  const b = (raw ?? {}) as { name?: unknown; address?: unknown };
  const address = parseAddress(b.address);
  if (!address) return null;
  const name = typeof b.name === "string" ? b.name.trim().replace(/\s+/g, " ").slice(0, 120) : "";
  const c = (raw as { company?: unknown } | null)?.company;
  if (c === undefined) return { name, address };
  if (c === null) return { name, address, company: null };
  // A company is invoiced from the country of its billing address.
  const company = parseCompany({ name, country: address.country, number: (c as { number?: unknown }).number, vat: (c as { vat?: unknown }).vat });
  return typeof company === "string" ? null : { name, address, company };
}

const isCompany = (customer: Stripe.Customer) => Boolean(customer.metadata?.[COMPANY_NUMBER_KEY]) || customer.tax_exempt === "reverse";

/** The details Stripe holds for a customer - `address` is `null` until it is complete enough to invoice. Never throws. */
export async function billingDetailsOf(stripe: Stripe, customerId: string): Promise<{ name: string; address: BillingAddress | null; company: boolean; companyNumber: string; companyVat: string } | null> {
  try {
    const customer = await stripe.customers.retrieve(customerId, { expand: ["tax_ids"] });
    if ("deleted" in customer && customer.deleted) return null;
    return { name: customer.name ?? "", address: parseAddress(customer.address), company: isCompany(customer), companyNumber: customer.metadata?.[COMPANY_NUMBER_KEY] ?? "", companyVat: customer.tax_ids?.data[0]?.value ?? "" };
  } catch {
    return null;
  }
}

/**
 * Saves the details on the customer; a person needs a name (2+ characters), a company saved earlier keeps its own unless
 * the order window names one. False when refused, `invalid_vat` when Stripe does not take the EU VAT number.
 */
export async function saveBillingDetails(stripe: Stripe, customerId: string, details: BillingDetails): Promise<boolean | "invalid_vat"> {
  try {
    const customer = await stripe.customers.retrieve(customerId);
    if ("deleted" in customer && customer.deleted) return false;
    // Only a company saved on the site is removed: one the team marked in Stripe by hand carries no number.
    const savedHere = Boolean(customer.metadata?.[COMPANY_NUMBER_KEY]);
    if (details.company) await saveCompany(stripe, customerId, details.company);
    else if (details.company === null && savedHere) await removeCompany(stripe, customerId);
    const company = Boolean(details.company) || (isCompany(customer) && !(details.company === null && savedHere));
    if (!company && details.name.length < 2) return false;
    const a = details.address;
    await stripe.customers.update(customerId, {
      address: { line1: a.line1, line2: a.line2 ?? "", city: a.city, state: a.state ?? "", postal_code: a.postal_code, country: a.country },
      ...(company ? {} : { name: details.name }),
    });
    return true;
  } catch (err) {
    return err instanceof Error && err.message === "invalid_vat" ? "invalid_vat" : false;
  }
}
