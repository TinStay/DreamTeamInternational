import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import { thresholdAmount } from "@/lib/eu-threshold";

const inv = (o: object) => ({ status: "paid", currency: "eur", total: 43080, total_excluding_tax: 35900, metadata: {}, customer_address: { country: "DE" }, customer: { id: "cus_1", metadata: {} }, ...o }) as unknown as Stripe.Invoice;

describe("the 10,000 euro limit on EU sales without a VAT number", () => {
  it("counts the tax base of an EU person's invoice, open or paid", () => {
    expect(thresholdAmount(inv({}))).toBe(35900);
    expect(thresholdAmount(inv({ status: "open" }))).toBe(35900);
  });
  it("leaves out voided invoices, drafts, Bulgaria, countries outside the EU and invoices without VAT", () => {
    expect(thresholdAmount(inv({ status: "void" }))).toBe(0);
    expect(thresholdAmount(inv({ status: "draft" }))).toBe(0);
    expect(thresholdAmount(inv({ customer_address: { country: "BG" } }))).toBe(0);
    expect(thresholdAmount(inv({ customer_address: { country: "US" } }))).toBe(0);
    expect(thresholdAmount(inv({ total: 319000, total_excluding_tax: 319000 }))).toBe(0);
  });
  it("takes a dollar invoice at the euro tax base its euro line recorded", () => {
    expect(thresholdAmount(inv({ currency: "usd", metadata: { eur_tax_base: "33179" } }))).toBe(33179);
    expect(thresholdAmount(inv({ currency: "usd" }))).toBeNull();
  });
});
