// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

/** The yearly renewal reminder: annual plans only, inside 30 days, once, and never for a cancelled plan. */
const mail = vi.hoisted(() => ({ sendEmail: vi.fn() }));
vi.mock("@/lib/email/send", () => mail);
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { email: "client@example.com", full_name: "Ana Client" } }) }) }) }) }),
}));

const { sendRenewalReminders } = await import("./renewal-reminders");
const now = new Date("2027-12-01T06:00:00Z");

function sub(over: { days?: number; interval?: string; metadata?: Record<string, string>; cancel?: boolean } = {}) {
  return {
    id: "sub_1",
    customer: "cus_1",
    status: "active",
    livemode: true,
    cancel_at_period_end: over.cancel ?? false,
    cancel_at: null,
    metadata: { user_id: "u1", plan_key: "creator", ...over.metadata },
    items: { data: [{ current_period_end: now.getTime() / 1000 + (over.days ?? 20) * 86_400, price: { unit_amount: 373_400, currency: "eur", recurring: { interval: over.interval ?? "year" } } }] },
  };
}
const update = vi.fn(async () => ({}));
const run = (...subs: unknown[]) =>
  sendRenewalReminders({ subscriptions: { list: () => (async function* () { yield* subs; })(), update } } as unknown as Stripe, now, "https://www.keplerbay.com");

beforeEach(() => {
  vi.clearAllMocks();
  mail.sendEmail.mockResolvedValue({ ok: true, id: "e1" });
});

describe("sendRenewalReminders", () => {
  it("reminds the client of an annual plan with the date, the price in their currency and the way to cancel, then notes it", async () => {
    expect(await run(sub())).toBe(1);
    const sent = mail.sendEmail.mock.calls[0][0];
    expect(sent.to).toBe("client@example.com");
    expect(sent.subject).toContain("21-12-2027");
    expect(sent.text).toContain("€3,734 / year");
    expect(sent.text).toContain("https://www.keplerbay.com/en/account");
    expect(update).toHaveBeenCalledWith("sub_1", { metadata: { renewal_reminded: "2027-12-21" } });
  });

  it("sends none for a monthly or cancelled plan, one renewing later, or a renewal already reminded of", async () => {
    expect(await run(sub({ interval: "month" }), sub({ cancel: true }), sub({ days: 31 }), sub({ metadata: { renewal_reminded: "2027-12-21" } }))).toBe(0);
    expect(mail.sendEmail).not.toHaveBeenCalled();
  });

  it("tries again the next day when the email did not go out", async () => {
    mail.sendEmail.mockResolvedValue({ ok: false, reason: "failed" });
    expect(await run(sub())).toBe(0);
    expect(update).not.toHaveBeenCalled();
  });
});
