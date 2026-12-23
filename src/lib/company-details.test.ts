import { describe, expect, it } from "vitest";
import { euVatValue, parseCompany } from "@/lib/company-details";
import { invoiceSettingsFor } from "@/lib/invoice-profiles";

describe("parseCompany", () => {
  it("takes a US company with its EIN", () => {
    expect(parseCompany({ name: "  Acme   Inc ", country: "us", number: "12-3456789", vat: "DE123456789" })).toEqual({ name: "Acme Inc", country: "US", number: "12-3456789", vat: "" });
  });
  it("asks every company for its company number", () => {
    for (const country of ["BG", "EE", "US"]) expect(parseCompany({ name: "Acme", country, number: "", vat: "EE123456789" })).toBe("invalid_number");
  });
  it("lets a company in the EU leave its VAT number out, or give it beside the company number", () => {
    expect(parseCompany({ name: "Firma OOD", country: "BG", number: "123456789" })).toEqual({ name: "Firma OOD", country: "BG", number: "123456789", vat: "" });
    expect(parseCompany({ name: "Test OÜ", country: "EE", number: "12345678", vat: "EE123456789" })).toEqual({ name: "Test OÜ", country: "EE", number: "12345678", vat: "EE123456789" });
    expect(parseCompany({ name: "Test OÜ", country: "EE", number: "12345678", vat: "?" })).toBe("invalid_vat");
  });
  it("refuses a missing name, a bad country or an odd number", () => {
    expect(parseCompany({ name: "A", country: "US", number: "123" })).toBe("invalid_name");
    expect(parseCompany({ name: "Acme", country: "USA", number: "123" })).toBe("invalid_country");
    expect(parseCompany({ name: "Acme", country: "US", number: "<script>" })).toBe("invalid_number");
  });
});

describe("euVatValue", () => {
  it("adds the country prefix once, and EL for Greece", () => {
    expect(euVatValue("DE", "123 456 789")).toBe("DE123456789");
    expect(euVatValue("DE", "de123456789")).toBe("DE123456789");
    expect(euVatValue("GR", "123456789")).toBe("EL123456789");
  });
});

describe("the company number on the invoice", () => {
  it("is shown for a company outside the EU, within Stripe's four fields", () => {
    const s = invoiceSettingsFor("intl_zero", "US", null, "12-3456789");
    expect(s.customFields).toContainEqual({ name: "Client company no.", value: "12-3456789" });
    expect(s.customFields.length).toBeLessThanOrEqual(4);
  });
  it("is shown for every other company too, and the reverse charge keeps its line", () => {
    for (const [key, country, name] of [["bg", "BG", "ЕИК на получателя"], ["intl_vat", "EE", "Client company no."], ["intl_zero", "EE", "Client company no."]] as const) {
      const fields = invoiceSettingsFor(key, country, null, "12345678").customFields;
      expect(fields).toContainEqual({ name, value: "12345678" });
      expect(fields.length).toBeLessThanOrEqual(4);
      if (key === "intl_zero") expect(fields.map((f) => f.name)).toEqual(expect.arrayContaining(["VAT", "Reverse charge"]));
    }
  });
});
