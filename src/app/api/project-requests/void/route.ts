import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createRateLimiter, isCrossSite } from "@/lib/server/form-guards";
import { voidStaleRequestInvoices } from "@/lib/project-request-invoices";

const isRateLimited = createRateLimiter(60_000, 20);

/**
 * The client withdrew or changed a change request: the unpaid invoices of their requests that are no longer waiting to
 * be paid are voided in Stripe, so an old invoice in their inbox can no longer be paid. Takes nothing from the browser -
 * which invoices go is read from the database and Stripe. Works while payments are paused too (it only closes invoices).
 */
export async function POST(request: Request) {
  if (isCrossSite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const stripe = getStripe();
  const admin = createAdminClient();
  if (!stripe || !admin) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  if (isRateLimited(auth.user.id, Date.now())) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const { data: profile } = await admin.from("profiles").select("stripe_customer_id").eq("id", auth.user.id).maybeSingle();
  const customer = typeof profile?.stripe_customer_id === "string" ? profile.stripe_customer_id : "";
  if (!customer) return NextResponse.json({ voided: 0 });
  return NextResponse.json({ voided: await voidStaleRequestInvoices(stripe, admin, customer) });
}
