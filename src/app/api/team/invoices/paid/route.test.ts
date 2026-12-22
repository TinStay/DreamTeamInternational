// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

/** `/api/team/invoices/paid` adds paid video time, so only the team may call it, and only on an invoice still open. */
const state = vi.hoisted(() => ({ user: null as { id: string; app_metadata: { role?: string } } | null, status: "open" }));
const inv = () => ({ id: "in_1", number: "0400000001", created: 1_760_000_000, total: 5000, total_excluding_tax: 5000, currency: "usd", status: state.status, lines: { data: [] } });
const stripe = { invoices: { retrieve: vi.fn(async () => inv()), pay: vi.fn(async () => ({ ...inv(), status: "paid" })) } };
vi.mock("@/lib/stripe", () => ({ getStripe: () => stripe }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getUser: async () => ({ data: { user: state.user } }) } }) }));

const { POST } = await import("./route");
const post = (id: unknown, headers: Record<string, string> = {}) => POST(new Request("http://localhost:3000/api/team/invoices/paid", { method: "POST", body: JSON.stringify({ id }), headers }));

beforeEach(() => {
  state.user = { id: "team-1", app_metadata: { role: "admin" } };
  state.status = "open";
  vi.clearAllMocks();
});

describe("/api/team/invoices/paid", () => {
  it("is for the team only, from our own site", async () => {
    expect((await post("in_1", { origin: "https://evil.example" })).status).toBe(403);
    state.user = { id: "client", app_metadata: {} };
    expect((await post("in_1")).status).toBe(403);
    state.user = null;
    expect((await post("in_1")).status).toBe(401);
    expect(stripe.invoices.pay).not.toHaveBeenCalled();
  });

  it("marks an open invoice paid outside Stripe", async () => {
    const res = await post("in_1");
    expect((await res.json()).invoice.status).toBe("paid");
    expect(stripe.invoices.pay).toHaveBeenCalledWith("in_1", { paid_out_of_band: true });
  });

  it("leaves a paid one as it is, and refuses a voided one or a bad id", async () => {
    state.status = "paid";
    expect((await post("in_1")).status).toBe(200);
    state.status = "void";
    expect((await post("in_1")).status).toBe(409);
    expect((await post("../x")).status).toBe(400);
    expect(stripe.invoices.pay).not.toHaveBeenCalled();
  });
});
