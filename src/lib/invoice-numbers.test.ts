import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { assignInvoiceNumber, formatInvoiceNumber, invoiceSeries, isAddressUnrecognized, requireVat } from "@/lib/invoice-numbers";

describe("invoice numbers by region", () => {
  it("puts Bulgaria in 02, the rest of the EU in 03 and every other country in 04", () => {
    expect(invoiceSeries("BG")).toBe("02");
    expect(invoiceSeries("de")).toBe("03");
    expect(invoiceSeries("FR")).toBe("03");
    expect(invoiceSeries("US")).toBe("04");
    expect(invoiceSeries("CH")).toBe("04");
    expect(invoiceSeries("GB")).toBe("04");
    expect(invoiceSeries(null)).toBeNull();
    expect(invoiceSeries("")).toBeNull();
  });

  it("writes ten digits: the series and an eight-digit counter", () => {
    expect(formatInvoiceNumber("02", 1)).toBe("0200000001");
    expect(formatInvoiceNumber("03", 42)).toBe("0300000042");
    expect(formatInvoiceNumber("04", 12345678)).toBe("0412345678");
  });

  const stripeWith = (invoice: object) => {
    const update = vi.fn(async () => ({}));
    return { stripe: { invoices: { retrieve: vi.fn(async () => invoice), update } } as unknown as Stripe, update };
  };
  const draft = (country: string | null, extra: object = {}) => ({ id: "in_1", status: "draft", livemode: false, metadata: {}, customer: { id: "cus_1", metadata: {}, address: country ? { country } : null }, ...extra });

  it("numbers a draft from the client's country, the company's country first", async () => {
    const allocate = vi.fn(async () => 7);
    const bg = stripeWith(draft("BG"));
    expect(await assignInvoiceNumber(bg.stripe, "in_1", allocate)).toBe("0200000007");
    expect(allocate).toHaveBeenCalledWith("02", false);
    expect(bg.update).toHaveBeenCalledWith("in_1", { number: "0200000007", metadata: { number_series: "02" } });

    const company = stripeWith(draft("US", { customer: { id: "cus_1", metadata: { company_country: "DE" }, address: { country: "US" } } }));
    expect(await assignInvoiceNumber(company.stripe, "in_1", allocate)).toBe("0300000007");
    const us = stripeWith(draft("US", { livemode: true }));
    expect(await assignInvoiceNumber(us.stripe, "in_1", allocate)).toBe("0400000007");
    expect(allocate).toHaveBeenLastCalledWith("04", true);
  });

  it("never numbers twice, never a finalized invoice, and keeps Stripe's number when it cannot take one", async () => {
    const allocate = vi.fn(async () => 9);
    const done = stripeWith(draft("BG", { number: "0200000003", metadata: { number_series: "02" } }));
    expect(await assignInvoiceNumber(done.stripe, "in_1", allocate)).toBe("0200000003");
    const open = stripeWith(draft("BG", { status: "open" }));
    expect(await assignInvoiceNumber(open.stripe, "in_1", allocate)).toBeNull();
    const unknown = stripeWith(draft(null));
    expect(await assignInvoiceNumber(unknown.stripe, "in_1", allocate)).toBeNull();
    expect(allocate).not.toHaveBeenCalled();
    const noDb = stripeWith(draft("BG"));
    expect(await assignInvoiceNumber(noDb.stripe, "in_1", async () => null)).toBeNull();
    expect(noDb.update).not.toHaveBeenCalled();
  });
});

describe("VAT that must be there", () => {
  const stripe = (profile: string, total: number, net: number) => ({ invoices: { retrieve: vi.fn(async () => ({ id: "in_1", total, total_excluding_tax: net, customer: { metadata: { invoice_profile: profile } } })), del: vi.fn(async () => ({})) } });

  it("refuses and deletes a Bulgarian or EU-person draft without VAT", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const profile of ["bg", "intl_vat"]) {
      const s = stripe(profile, 27900, 27900);
      await expect(requireVat(s as unknown as Stripe, "in_1")).rejects.toThrow("vat_missing");
      expect(s.invoices.del).toHaveBeenCalledWith("in_1");
    }
    log.mockRestore();
  });

  it("refuses and deletes a draft whose address Stripe Tax cannot place, whoever the client is", async () => {
    const s = { invoices: { retrieve: vi.fn(async () => ({ id: "in_1", total: 23920, total_excluding_tax: 23920, automatic_tax: { enabled: true, status: "requires_location_inputs" }, customer: { metadata: { invoice_profile: "third_person" } } })), del: vi.fn(async () => ({})) } };
    const refused = await requireVat(s as unknown as Stripe, "in_1").catch((err: unknown) => err);
    expect(isAddressUnrecognized(refused)).toBe(true);
    expect(s.invoices.del).toHaveBeenCalledWith("in_1");
  });

  it("lets through a taxed one, and the clients who pay none", async () => {
    for (const [profile, total] of [["bg", 33480], ["intl_vat", 33480], ["intl_zero", 27900], ["third_person", 27900]] as const) {
      const s = stripe(profile, total, 27900);
      await requireVat(s as unknown as Stripe, "in_1");
      expect(s.invoices.del).not.toHaveBeenCalled();
    }
  });
});
