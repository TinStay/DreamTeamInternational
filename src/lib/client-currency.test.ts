import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { customerCurrency } from "@/lib/client-currency";
import { EUR_COUNTRIES } from "@/lib/pricing";
import { EU_COUNTRIES } from "@/lib/invoice-profiles";

const stripeWith = (customer: object | Error) =>
  ({ customers: { retrieve: vi.fn(async () => { if (customer instanceof Error) throw customer; return customer; }) } }) as unknown as Stripe;

describe("the currency a client is invoiced in", () => {
  it("is euro for Bulgaria and every other EU country, dollars elsewhere", async () => {
    for (const country of EUR_COUNTRIES) expect(await customerCurrency(stripeWith({ address: { country }, metadata: {} }), "cus_1")).toBe("eur");
    for (const country of ["US", "GB", "CH", "NO", "CA"]) expect(await customerCurrency(stripeWith({ address: { country }, metadata: {} }), "cus_1")).toBe("usd");
  });

  it("covers exactly the countries the invoice texts treat as the EU", () => {
    expect([...EUR_COUNTRIES].sort()).toEqual([...EU_COUNTRIES].sort());
  });

  it("follows the company's country before the billing address", async () => {
    expect(await customerCurrency(stripeWith({ address: { country: "US" }, metadata: { company_country: "BG" } }), "cus_1")).toBe("eur");
    expect(await customerCurrency(stripeWith({ address: { country: "DE" }, metadata: { company_country: "US" } }), "cus_1")).toBe("usd");
  });

  it("is dollars while the country is unknown or Stripe cannot be read", async () => {
    expect(await customerCurrency(stripeWith({ address: null, metadata: {} }), "cus_1")).toBe("usd");
    expect(await customerCurrency(stripeWith({ deleted: true }), "cus_1")).toBe("usd");
    expect(await customerCurrency(stripeWith(new Error("down")), "cus_1")).toBe("usd");
  });
});
