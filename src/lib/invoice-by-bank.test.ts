// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

/**
 * Orders paid by bank transfer: our own email carries the PDF and the bank details, Stripe's email is the fallback, and
 * the order window's person / company choice reaches the Stripe customer. The IBAN below is the public example one.
 */
const send = vi.hoisted(() => vi.fn(async (...args: [Record<string, unknown>]) => (void args, { ok: true, id: "em_1" }) as { ok: boolean; id?: string }));
vi.mock("@/lib/email/send", () => ({ sendEmail: send, teamInbox: () => "team@example.com" }));
vi.mock("@/lib/invoice-numbers", () => ({ prepareInvoiceDraft: vi.fn(async () => {}), requireVat: vi.fn(async () => {}) }));
vi.mock("@/lib/subscriptions", () => ({ hasLiveSubscription: vi.fn(async () => false) }));

const { sendOrderInvoice } = await import("@/lib/invoice-orders");
const { canInvoice, invoicePayBy } = await import("@/lib/invoice-profiles");
const { parseBillingDetails, saveBillingDetails } = await import("@/lib/billing-details");

const IBAN = "GB82WEST12345698765432";
const finalized = { id: "in_1", number: "0400000001", customer_email: "ada@example.com", customer_name: "Ada", invoice_pdf: "https://pay.stripe.com/x.pdf", total: 29900, currency: "usd", due_date: 1797984000 };
const stripe = {
  invoices: { create: vi.fn(async () => ({ id: "in_1" })), finalizeInvoice: vi.fn(async () => finalized), sendInvoice: vi.fn(async () => finalized) },
  invoiceItems: { create: vi.fn(async () => ({})) },
};
const order = { customer: "cus_1", amountCents: 29900, line: "Keplerbay - Personal", metadata: {}, profiled: true };

beforeEach(() => {
  vi.clearAllMocks();
  send.mockResolvedValue({ ok: true, id: "em_1" });
  vi.stubEnv("INVOICE_BANK_IBAN", IBAN);
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubGlobal("fetch", vi.fn(async () => new Response("%PDF-1.7")));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("an order paid by bank transfer", () => {
  it("goes out in our email, with the PDF, the account and the number as the reference - and not from Stripe too", async () => {
    await sendOrderInvoice(stripe as unknown as Stripe, order);
    const email = send.mock.calls[0][0] as { to: string; html: string; text: string; attachments: { filename: string }[] };
    expect(email.to).toBe("ada@example.com");
    expect(email.attachments[0].filename).toBe("Keplerbay-invoice-0400000001.pdf");
    for (const part of [IBAN, "$299.00", "0400000001"]) {
      expect(email.html).toContain(part);
      expect(email.text).toContain(part);
    }
    expect(stripe.invoices.sendInvoice).not.toHaveBeenCalled();
  });

  it("falls back to Stripe's email when ours fails or the PDF is missing", async () => {
    send.mockResolvedValue({ ok: false });
    await sendOrderInvoice(stripe as unknown as Stripe, order);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("<html>", { status: 200 })));
    await sendOrderInvoice(stripe as unknown as Stripe, order);
    expect(stripe.invoices.sendInvoice).toHaveBeenCalledTimes(2);
  });

  it("tells the team which transfer to look for", async () => {
    await sendOrderInvoice(stripe as unknown as Stripe, order);
    const team = send.mock.calls[1][0] as { to: string; subject: string; text: string };
    expect(team.to).toBe("team@example.com");
    expect(team.subject).toContain("0400000001");
    expect(team.text).toContain("Mark as paid");
  });

  it("is the only way to pay, and no order is taken without an account to pay to", () => {
    expect(invoicePayBy({})).toBe("bank");
    expect(canInvoice({})).toBe(false);
    expect(canInvoice({ INVOICE_BANK_IBAN: "nonsense" })).toBe(false);
    expect(canInvoice({ INVOICE_BANK_IBAN: IBAN })).toBe(true);
    expect(canInvoice({ INVOICE_PAY_BY: "link" })).toBe(true);
    expect(invoicePayBy({ INVOICE_BANK_IBAN: IBAN, INVOICE_PAY_BY: "link" })).toBe("link");
  });
});

describe("person or company in the order window", () => {
  const address = { line1: "1 Main St", city: "Berlin", postal_code: "10115", country: "DE" };
  const customers = (metadata: Record<string, string> = {}, tax_exempt = "none", refuse = false) => ({
    customers: {
      retrieve: vi.fn(async () => ({ id: "cus_1", name: "Old", metadata, tax_exempt })),
      update: vi.fn(async (...args: unknown[]) => (void args, {})),
      listTaxIds: vi.fn(async () => ({ data: [] })),
      deleteTaxId: vi.fn(),
      createTaxId: vi.fn(async () => {
        if (refuse) throw new Error("bad");
        return {};
      }),
    },
  });

  it("asks a company for its company number and takes its VAT number, and leaves an unsaid choice alone", () => {
    expect(parseBillingDetails({ name: "Acme GmbH", address, company: { number: "" } })).toBeNull();
    expect(parseBillingDetails({ name: "Acme GmbH", address, company: { number: "HRB 12345", vat: "DE123456789" } })?.company).toEqual({ name: "Acme GmbH", country: "DE", number: "HRB 12345", vat: "DE123456789" });
    expect(parseBillingDetails({ name: "Ada", address })).toEqual({ name: "Ada", address: expect.objectContaining(address) });
  });

  it("saves a company, reports a refused VAT number, and turns a saved company back into a person", async () => {
    const company = { name: "Acme GmbH", country: "DE", number: "HRB 12345", vat: "DE123456789" };
    const ok = customers();
    expect(await saveBillingDetails(ok as unknown as Stripe, "cus_1", { name: "Acme GmbH", address, company })).toBe(true);
    expect(ok.customers.createTaxId).toHaveBeenCalledWith("cus_1", { type: "eu_vat", value: "DE123456789" });
    expect(await saveBillingDetails(customers({}, "none", true) as unknown as Stripe, "cus_1", { name: "Acme GmbH", address, company })).toBe("invalid_vat");

    // No VAT number: saved as a company, with nothing that would take the VAT off.
    const noVat = customers();
    expect(await saveBillingDetails(noVat as unknown as Stripe, "cus_1", { name: "Acme GmbH", address, company: { ...company, vat: "" } })).toBe(true);
    expect(noVat.customers.createTaxId).not.toHaveBeenCalled();
    expect(noVat.customers.update).toHaveBeenCalledWith("cus_1", expect.objectContaining({ tax_exempt: "none", metadata: expect.objectContaining({ company_number: "HRB 12345" }) }));

    const back = customers({ company_number: "DE1" });
    expect(await saveBillingDetails(back as unknown as Stripe, "cus_1", { name: "Ada Client", address, company: null })).toBe(true);
    expect(back.customers.update).toHaveBeenLastCalledWith("cus_1", expect.objectContaining({ name: "Ada Client" }));

    // A company the team marked in Stripe by hand is never untaxed or renamed from the window.
    const team = customers({}, "reverse");
    expect(await saveBillingDetails(team as unknown as Stripe, "cus_1", { name: "X Y", address, company: null })).toBe(true);
    expect(team.customers.update).toHaveBeenCalledTimes(1);
    expect(team.customers.update.mock.calls[0][1]).not.toHaveProperty("name");
  });
});
