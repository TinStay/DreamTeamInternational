import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { addEurEquivalent, eurLine, parseEcbRate, toEurCents } from "@/lib/eur-equivalent";

const XML = `<Cube><Cube time='2026-12-11'><Cube currency='USD' rate='1.0820'/><Cube currency='GBP' rate='0.83505'/></Cube></Cube>`;

describe("the euro line on an invoice", () => {
  it("reads a currency's rate and its date from the ECB file", () => {
    expect(parseEcbRate(XML, "usd")).toEqual({ rate: 1.082, date: "2026-12-11" });
    expect(parseEcbRate(XML, "CHF")).toBeNull();
    expect(parseEcbRate("<html>down</html>", "usd")).toBeNull();
  });

  it("converts at the rate and writes the line in the client's language", () => {
    expect(toEurCents(99000, 1.082)).toBe(91497);
    const ecb = { rate: 1.082, date: "2026-12-11" };
    expect(eurLine({ baseMinor: 99000, vatMinor: 19800, currency: "usd" }, ecb, true)).toBe(
      "Равностойност в евро (чл. 26 ЗДДС): данъчна основа 914,97 EUR · ДДС 182,99 EUR · курс на ЕЦБ от 11-12-2026: 1 EUR = 1,082 USD",
    );
    const en = eurLine({ baseMinor: 99000, vatMinor: 0, currency: "usd" }, ecb, false);
    expect(en).toBe("Equivalent in euro (Art. 26 of the Bulgarian VAT Act): tax base EUR 914.97 · VAT EUR 0.00 · ECB rate of 11-12-2026: EUR 1 = USD 1.082");
    // One language per invoice: no Cyrillic on an English invoice.
    expect(en).not.toMatch(/[\u0400-\u04FF]/);
  });

  it("adds the line after the company footer of a draft, once, and never to a euro invoice", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(XML)));
    const update = vi.fn(async () => ({}));
    const draft = { id: "in_1", currency: "usd", status: "draft", total: 118800, total_excluding_tax: 99000, footer: "DT A I Ltd.", metadata: {}, customer: { id: "cus_1", metadata: { invoice_profile: "intl_vat" } } };
    const stripe = (invoice: object) => ({ invoices: { retrieve: vi.fn(async () => invoice), update } }) as unknown as Stripe;
    expect(await addEurEquivalent(stripe(draft), "in_1")).toBe(true);
    expect(update).toHaveBeenCalledWith("in_1", {
      footer: expect.stringMatching(/^DT A I Ltd\.\nEquivalent in euro/),
      metadata: { eur_rate: "1.082", eur_rate_date: "2026-12-11", eur_tax_base: "91497", eur_vat: "18299" },
    });
    update.mockClear();
    expect(await addEurEquivalent(stripe({ ...draft, currency: "eur" }), "in_1")).toBe(true);
    expect(await addEurEquivalent(stripe({ ...draft, metadata: { eur_rate: "1.082" } }), "in_1")).toBe(true);
    expect(await addEurEquivalent(stripe({ ...draft, status: "open" }), "in_1")).toBe(false);
    expect(update).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
