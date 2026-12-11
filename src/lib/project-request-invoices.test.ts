import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";

vi.mock("server-only", () => ({}));
const { voidStaleRequestInvoices, expireProjectRequest } = await import("@/lib/project-request-invoices");

const invoice = (id: string, metadata: Record<string, string>) => ({ id, metadata });
const request = (flow: Record<string, string>) => ({ flow: "invoice", purchase_type: "project_request", ...flow });

function setup(invoices: ReturnType<typeof invoice>[], rows: { id: string; status: string; stripe_session_id: string | null }[]) {
  const voidInvoice = vi.fn(async () => ({}));
  const stripe = { invoices: { list: vi.fn(async () => ({ data: invoices })), voidInvoice } } as unknown as Stripe;
  const admin = { from: () => ({ select: () => ({ in: async () => ({ data: rows, error: null }) }) }) } as unknown as SupabaseClient;
  return { stripe, admin, voidInvoice };
}

describe("voidStaleRequestInvoices", () => {
  it("voids the invoices of withdrawn, replaced and re-invoiced requests, and keeps the current one", async () => {
    const { stripe, admin, voidInvoice } = setup(
      [
        invoice("in_current", request({ request_id: "a" })),
        invoice("in_withdrawn", request({ request_id: "b" })),
        invoice("in_older", request({ request_id: "a" })),
        invoice("in_gone", request({ request_id: "missing" })),
        invoice("in_plan", { flow: "invoice", purchase_type: "subscription" }),
        invoice("in_team", { purchase_type: "custom_invoice" }),
      ],
      [
        { id: "a", status: "awaiting_payment", stripe_session_id: "in_current" },
        { id: "b", status: "cancelled", stripe_session_id: "in_withdrawn" },
      ],
    );
    expect(await voidStaleRequestInvoices(stripe, admin, "cus_1")).toBe(3);
    expect(voidInvoice.mock.calls.map((call) => (call as unknown[])[0])).toEqual(["in_withdrawn", "in_older", "in_gone"]);
  });

  it("touches nothing when the client has no change-request invoices open", async () => {
    const { stripe, admin, voidInvoice } = setup([invoice("in_plan", { flow: "invoice", purchase_type: "one_time" })], []);
    expect(await voidStaleRequestInvoices(stripe, admin, "cus_1")).toBe(0);
    expect(voidInvoice).not.toHaveBeenCalled();
  });
});

describe("expireProjectRequest", () => {
  function db(rows: Record<string, unknown>[]) {
    const insert = vi.fn(async () => ({ error: null }));
    const chain = { eq: () => chain, select: async () => ({ data: rows, error: null }) };
    const admin = { from: (table: string) => (table === "credit_ledger" ? { insert } : { update: () => chain }) } as unknown as SupabaseClient;
    return { admin, insert };
  }

  it("cancels the request and gives its seconds back", async () => {
    const { admin, insert } = db([{ user_id: "u1", project_id: "p1", kind: "length", cost_seconds: 20 }]);
    expect(await expireProjectRequest(admin, "r1")).toBe(20);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ user_id: "u1", seconds: 20, kind: "refund", project_id: "p1" }));
  });

  it("refunds nothing for a request already closed, or one that took no seconds", async () => {
    const closed = db([]);
    expect(await expireProjectRequest(closed.admin, "r1")).toBe(0);
    expect(closed.insert).not.toHaveBeenCalled();
    const money = db([{ user_id: "u1", project_id: "p1", kind: "deadline", cost_seconds: 0 }]);
    expect(await expireProjectRequest(money.admin, "r2")).toBe(0);
    expect(money.insert).not.toHaveBeenCalled();
  });
});
