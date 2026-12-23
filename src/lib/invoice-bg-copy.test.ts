import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import { bulgarianInvoiceHtml, vatBasisBg } from "@/lib/invoice-bg-copy";

describe("the Bulgarian copy of an invoice", () => {
  it("states the accountant's basis for each kind of client", () => {
    expect(vatBasisBg("BG", true, 17800)).toBe("ДДС 20%");
    expect(vatBasisBg("DE", true, 0)).toBe("Без ДДС - чл. 21, ал. 2 от ЗДДС (обратно начисляване)");
    expect(vatBasisBg("DE", false, 7180)).toBe("ДДС 20%");
    expect(vatBasisBg("US", true, 0)).toBe("Без ДДС - чл. 21, ал. 2 от ЗДДС");
    expect(vatBasisBg("US", false, 0)).toBe("Без ДДС - чл. 21, ал. 6 от ЗДДС");
  });
  it("keeps the number and the amounts, escapes the client's text and carries the euro figures", () => {
    const html = bulgarianInvoiceHtml({
      number: "0400000012", currency: "usd", status: "open", created: 1797033600, due_date: 1797638400, total: 38900, total_excluding_tax: 38900,
      customer_name: "John <Miller>", customer_email: "j@example.com", customer_address: { line1: "500 Market St", city: "San Francisco", country: "US" },
      metadata: { eur_rate: "1.082", eur_rate_date: "2026-12-11", eur_tax_base: "35952", eur_vat: "0" },
      lines: { data: [{ description: "Keplerbay - Creator, monthly plan - first month (40 seconds of AI video) (EUR 359.52)", quantity: 1, amount: 38900 }] },
      customer: { id: "cus_1", metadata: {}, tax_exempt: "exempt" },
    } as unknown as Stripe.Invoice);
    expect(html).toContain("фактура № 0400000012");
    expect(html).toContain("John &lt;Miller&gt;");
    // The euro amount in brackets beside every dollar amount, and the line still translated under its bracket.
    expect(html.match(/389,00 USD \(359,52 EUR\)/g)).toHaveLength(4);
    // The unit price has its own column (чл. 114, ал. 1, т. 11 ЗДДС), and the country its Bulgarian name.
    expect(html).toContain("Ед. цена без ДДС");
    expect(html).toContain("Съединени щати");
    expect(html).toContain("0,00 USD (0,00 EUR)");
    expect(html).toContain("месечен план - първи месец (40 секунди AI видео)</td>");
    expect(html).toContain("Без ДДС - чл. 21, ал. 6 от ЗДДС");
    expect(html).toContain("данъчна основа 359,52 EUR");
    expect(html).toContain("1 EUR = 1,082 USD");
  });
});
