import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { EMAIL_RE, clean, clientIp, createRateLimiter, isCrossSite } from "@/lib/server/form-guards";
import { signInEmail } from "@/lib/email/sign-in-email";
import { sendEmail } from "@/lib/email/send";
import { myProjectsPath, safeNextPath } from "@/lib/routes";

// A person asks for a code once or twice. Per visitor, and per address so nobody's inbox can be flooded from one place.
const visitorLimited = createRateLimiter(10 * 60_000, 10);
const addressLimited = createRateLimiter(10 * 60_000, 4);

/**
 * `POST /api/auth/email` - signs a client in (or up) by email. Supabase makes the one-time code (`generateLink`, which
 * creates the account on a sign-up) and **our own email** carries it, as a code to type and as a link to
 * `/en/sign-in#token=...`. Until 23-12-2026 the browser asked Supabase for its email instead: that link only worked in the
 * browser that had asked for it (PKCE), so opened from a mail app or on a phone it signed nobody in - and Supabase's
 * built-in sender allows a handful of emails an hour. The code is checked by Supabase (`verifyOtp`, `type: "email"`),
 * works once and expires.
 */
export async function POST(request: Request) {
  if (isCrossSite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = (await request.json().catch(() => ({}))) as { email?: unknown; mode?: unknown; agreed?: unknown; next?: unknown };
  const email = clean(body.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  const signup = body.mode === "signup";
  if (signup && body.agreed !== true) return NextResponse.json({ error: "consent_required" }, { status: 400 });
  const now = Date.now();
  if (visitorLimited(clientIp(request), now) || addressLimited(email, now)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const admin = createAdminClient();
  if (!admin || !process.env.RESEND_API_KEY) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  // Logging in never creates an account: that needs the consent on the sign-up side. `profiles` has one row per account.
  if (!signup) {
    const { data, error } = await admin.from("profiles").select("id").eq("email", email).limit(1);
    if (error) return NextResponse.json({ error: "failed" }, { status: 502 });
    if (!data || data.length === 0) return NextResponse.json({ error: "no_account" }, { status: 404 });
  }

  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
    ...(signup ? { options: { data: { terms_accepted_at: new Date(now).toISOString(), age_confirmed: true } } } : {}),
  });
  const code = data?.properties?.email_otp;
  const token = data?.properties?.hashed_token;
  if (error || !code || !token) return NextResponse.json({ error: "failed" }, { status: 502 });

  const next = safeNextPath(typeof body.next === "string" ? body.next : null) ?? myProjectsPath("en");
  // In the fragment, not the query: a browser never sends it to a server, so it stays out of logs and analytics.
  const link = `${new URL(request.url).origin}/en/sign-in#token=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`;
  const sent = await sendEmail({
    to: email,
    ...signInEmail(code, link, data.properties.verification_type === "signup"),
    idempotencyKey: `sign-in:${createHash("sha256").update(token).digest("hex").slice(0, 40)}`,
    tags: [{ name: "kind", value: "sign_in" }],
  });
  if (!sent.ok) return NextResponse.json({ error: "failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
