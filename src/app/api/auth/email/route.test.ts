// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `/api/auth/email` - the one-time code. Logging in must never create an account, signing up needs the consent, and the
 * code goes to the inbox only - never back to the browser that asked.
 */
const db = vi.hoisted(() => ({ profile: [{ id: "u1" }] as { id: string }[] }));
const generateLink = vi.hoisted(() => vi.fn());
const sendEmail = vi.hoisted(() => vi.fn(async (...args: [Record<string, unknown>]) => (void args, { ok: true })));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: db.profile, error: null }) }) }) }),
    auth: { admin: { generateLink } },
  }),
}));
vi.mock("@/lib/email/send", () => ({ sendEmail }));

const { POST } = await import("./route");
let n = 0;
const post = (body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  POST(new Request("https://www.keplerbay.com/api/auth/email", { method: "POST", body: JSON.stringify({ email: `ana${++n}@example.com`, mode: "login", ...body }), headers: { "x-forwarded-for": `10.0.0.${n}`, ...headers } }));

beforeEach(() => {
  process.env.RESEND_API_KEY = "test";
  db.profile = [{ id: "u1" }];
  sendEmail.mockClear();
  generateLink.mockReset().mockResolvedValue({ data: { properties: { email_otp: "482913", hashed_token: "hash-1", verification_type: "magiclink" } }, error: null });
});

describe("/api/auth/email", () => {
  it("emails the code and a link that works on any device, and tells the browser neither", async () => {
    const res = await post({ email: " Ana@Example.com ", next: "/en/my-projects/1" });
    expect(await res.json()).toEqual({ ok: true });
    const mail = sendEmail.mock.calls[0][0] as { to: string; subject: string; html: string; text: string };
    expect(mail.to).toBe("ana@example.com");
    expect(mail.subject).toContain("482913");
    expect(mail.text).toContain("https://www.keplerbay.com/en/sign-in#token=hash-1&next=%2Fen%2Fmy-projects%2F1");
  });

  it("never creates an account on a log-in", async () => {
    db.profile = [];
    const res = await post({});
    expect([res.status, await res.json()]).toEqual([404, { error: "no_account" }]);
    expect(generateLink).not.toHaveBeenCalled();
  });

  it("signs up only with the consent, and records it on the account", async () => {
    db.profile = [];
    expect((await post({ mode: "signup" })).status).toBe(400);
    expect(generateLink).not.toHaveBeenCalled();
    expect((await post({ mode: "signup", agreed: true })).status).toBe(200);
    expect(generateLink.mock.calls[0][0].options.data).toMatchObject({ age_confirmed: true, terms_accepted_at: expect.any(String) });
  });

  it("refuses other sites, bad addresses and a burst for one inbox, and keeps `next` on this site", async () => {
    expect((await post({}, { origin: "https://evil.example" })).status).toBe(403);
    expect((await post({ email: "nope" })).status).toBe(400);
    await post({ next: "https://evil.example" });
    expect((sendEmail.mock.calls[0][0] as unknown as { text: string }).text).not.toContain("evil.example");
    const statuses = [];
    for (let i = 0; i < 5; i++) statuses.push((await post({ email: "same@example.com" })).status);
    expect(statuses).toEqual([200, 200, 200, 200, 429]);
  });

  it("reports a failed email instead of saying it was sent", async () => {
    sendEmail.mockResolvedValueOnce({ ok: false });
    expect((await post({})).status).toBe(502);
  });
});
