import type Stripe from "stripe";
import { currencyForCountry, type Currency } from "@/lib/pricing";

/**
 * The currency a client is priced and invoiced in: **euro in the European Union, dollars anywhere else** (the owner,
 * 11-12-2026). It follows the country their invoices are made for - the company saved on the account page first, else
 * the billing address on their Stripe customer - the same country that picks their invoice texts
 * (`lib/invoice-profiles.ts`). Dollars while the country is unknown or Stripe cannot be read. Never throws.
 */
export async function customerCurrency(stripe: Stripe, customerId: string): Promise<Currency> {
  try {
    const customer = await stripe.customers.retrieve(customerId);
    if ("deleted" in customer && customer.deleted) return "usd";
    return currencyForCountry(customer.metadata?.company_country || customer.address?.country);
  } catch {
    return "usd";
  }
}
