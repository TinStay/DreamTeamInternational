import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { applyInvoiceProfile, bankDetails, invoiceProfileFor, invoiceSettingsFor } from "@/lib/invoice-profiles";

describe("invoiceProfileFor", () => {
  it("gives a Bulgarian client the Bulgarian invoice, with or without a tax ID", () => {
    expect(invoiceProfileFor("BG", false)).toBe("bg");
    expect(invoiceProfileFor("bg", true)).toBe("bg");
  });
  it("gives a business abroad with a tax ID the 0% invoice", () => {
    expect(invoiceProfileFor("CH", true)).toBe("intl_zero");
    expect(invoiceProfileFor("DE", true)).toBe("intl_zero");
    expect(invoiceProfileFor("IL", true)).toBe("intl_zero");
  });
  it("gives a person in the EU the invoice with VAT, and a person outside it the one without (the accountant's table)", () => {
    expect(invoiceProfileFor("FR", false)).toBe("intl_vat");
    expect(invoiceProfileFor("US", false)).toBe("third_person");
    expect(invoiceProfileFor("CH", false)).toBe("third_person");
    const fields = invoiceSettingsFor("third_person", "US", null).customFields;
    expect(fields).toContainEqual({ name: "VAT", value: "0% - Art. 21, para. 6 of the Bulgarian VAT Act" });
  });
  it("gives a customer marked reverse-charge the 0% invoice, with or without a tax ID", () => {
    expect(invoiceProfileFor("US", false, true)).toBe("intl_zero");
    expect(invoiceProfileFor("DE", false, true)).toBe("intl_zero");
    expect(invoiceProfileFor("BG", false, true)).toBe("bg");
  });
  it("waits while the country is unknown", () => {
    expect(invoiceProfileFor(null, true)).toBeNull();
    expect(invoiceProfileFor("", false)).toBeNull();
    expect(invoiceProfileFor("Bulgaria", false)).toBeNull();
  });
});

describe("invoiceSettingsFor", () => {
  const bank = { name: "Bank DSK", iban: "BG00TEST00000000000000", bic: "STSABGSF" };

  it("writes the Bulgarian invoice in Bulgarian, the company in Cyrillic", () => {
    const s = invoiceSettingsFor("bg", "BG", bank);
    expect(s.locales[0]).toBe("bg");
    expect(s.footer).toContain("ДТ Ей Ай ООД");
    expect(s.footer).toContain("ЕИК 208668338");
    expect(s.footer).toContain("IBAN: BG00TEST00000000000000");
    expect(s.customFields.map((f) => f.name)).toContain("Дата на данъчно събитие");
  });
  it("gives the 0% invoice its legal basis, and an EU business the reverse charge too", () => {
    const swiss = invoiceSettingsFor("intl_zero", "CH", null);
    expect(swiss.footer).toContain("DT A I Ltd.");
    expect(swiss.footer).not.toContain("ДТ Ей Ай");
    expect(swiss.footer).not.toContain("IBAN");
    expect(swiss.customFields).toContainEqual({ name: "VAT", value: "0% - Art. 21, para. 2 of the Bulgarian VAT Act" });
    expect(swiss.customFields.find((f) => f.name === "VAT")?.value).not.toContain("reverse charge");
    const german = invoiceSettingsFor("intl_zero", "DE", null);
    expect(german.customFields.find((f) => f.name === "VAT")?.value).toContain("reverse charge, Art. 196 Directive 2006/112/EC");
  });
  it("names the seller on two lines and the date of supply on every invoice, within Stripe's four header fields", () => {
    for (const [key, country] of [["bg", "BG"], ["intl_zero", "DE"], ["intl_zero", "CH"], ["intl_vat", "FR"], ["third_person", "US"]] as const) {
      for (const number of ["", "12345678"]) {
        const s = invoiceSettingsFor(key, country, bank, number);
        expect(s.customFields.length).toBeLessThanOrEqual(4);
        expect(s.customFields.every((f) => f.name.length <= 40 && f.value.length <= 140)).toBe(true);
        expect(s.customFields.slice(0, 2)).toEqual(
          key === "bg"
            ? [{ name: "Юридическо име", value: "ДТ Ей Ай ООД" }, { name: "Търговско име", value: "Keplerbay" }]
            : [{ name: "Legal name", value: "DT A I Ltd." }, { name: "Trading name", value: "Keplerbay" }],
        );
        expect(`${s.footer} ${s.customFields.map((f) => f.name).join(" ")}`).toMatch(/Date of supply|Дата на данъчно събитие/);
        if (number) expect(s.customFields.some((f) => f.value === number)).toBe(true);
      }
    }
  });
  it("gives the invoice with VAT no exemption line", () => {
    expect(invoiceSettingsFor("intl_vat", "FR", null).customFields.some((f) => f.name === "VAT")).toBe(false);
  });
});

describe("bankDetails", () => {
  it("reads the IBAN from the environment only, and refuses a malformed one", () => {
    expect(bankDetails({})).toBeNull();
    expect(bankDetails({ INVOICE_BANK_IBAN: "not an iban" })).toBeNull();
    expect(bankDetails({ INVOICE_BANK_IBAN: "bg00 test 0000 0000 0000 00" })).toEqual({ name: "Bank DSK", iban: "BG00TEST00000000000000", bic: "STSABGSF" });
  });
});

describe("applyInvoiceProfile", () => {
  function stripeWith(customer: Partial<Stripe.Customer>) {
    const update = vi.fn().mockResolvedValue({});
    const retrieve = vi.fn().mockResolvedValue({ id: "cus_1", metadata: {}, invoice_settings: {}, tax_ids: { data: [] }, ...customer });
    return { stripe: { customers: { retrieve, update } } as unknown as Stripe, update };
  }

  it("writes the texts onto the customer from their address", async () => {
    const { stripe, update } = stripeWith({ address: { country: "BG" } as Stripe.Address });
    expect(await applyInvoiceProfile(stripe, "cus_1")).toBe("bg");
    expect(update).toHaveBeenCalledWith("cus_1", expect.objectContaining({ preferred_locales: ["bg", "en"], metadata: { invoice_profile: "bg" } }));
  });
  it("leaves a customer with no country alone", async () => {
    const { stripe, update } = stripeWith({ address: null });
    expect(await applyInvoiceProfile(stripe, "cus_1")).toBeNull();
    expect(update).not.toHaveBeenCalled();
  });
  it("marks a person outside the EU exempt from VAT, and unmarks them when they move into the EU", async () => {
    const us = stripeWith({ address: { country: "US" } as Stripe.Address, tax_exempt: "none" });
    expect(await applyInvoiceProfile(us.stripe, "cus_1")).toBe("third_person");
    expect(us.update).toHaveBeenCalledWith("cus_1", expect.objectContaining({ tax_exempt: "exempt", metadata: { invoice_profile: "third_person", auto_tax_exempt: "true" } }));

    const moved = stripeWith({ address: { country: "DE" } as Stripe.Address, tax_exempt: "exempt", metadata: { auto_tax_exempt: "true", invoice_profile: "third_person" } });
    expect(await applyInvoiceProfile(moved.stripe, "cus_1")).toBe("intl_vat");
    expect(moved.update).toHaveBeenCalledWith("cus_1", expect.objectContaining({ tax_exempt: "none", metadata: { invoice_profile: "intl_vat", auto_tax_exempt: "" } }));

    // An exemption the team set by hand in Stripe is never undone.
    const byHand = stripeWith({ address: { country: "DE" } as Stripe.Address, tax_exempt: "exempt" });
    await applyInvoiceProfile(byHand.stripe, "cus_1");
    expect(byHand.update).toHaveBeenCalledWith("cus_1", expect.not.objectContaining({ tax_exempt: expect.anything() }));

    // A person in the EU or in Bulgaria is never marked.
    const fr = stripeWith({ address: { country: "FR" } as Stripe.Address, tax_exempt: "none" });
    await applyInvoiceProfile(fr.stripe, "cus_1");
    expect(fr.update).toHaveBeenCalledWith("cus_1", expect.not.objectContaining({ tax_exempt: expect.anything() }));
  });
  it("never throws", async () => {
    const stripe = { customers: { retrieve: vi.fn().mockRejectedValue(new Error("down")) } } as unknown as Stripe;
    expect(await applyInvoiceProfile(stripe, "cus_1")).toBeNull();
  });
});
