import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { isTeamUser } from "@/lib/team";
import { invoiceSummary } from "@/lib/invoices";
import { isCrossSite } from "@/lib/server/form-guards";

export const runtime = "nodejs";

/**
 * `POST { id }` - the team has seen the client's **bank transfer** arrive and marks the invoice paid. Stripe records it
 * as paid outside Stripe (no fee) and sends `invoice.paid`, so the webhook does everything a card payment would: the
 * video time, the order, the plan's subscription, a paid change request. Cannot be undone from here.
 */
export async function POST(request: Request) {
  if (isCrossSite(request)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  if (!isTeamUser(auth.user)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const body = (await request.json().catch(() => ({}))) as { id?: unknown };
  const id = typeof body.id === "string" ? body.id : "";
  if (!/^in_[A-Za-z0-9]+$/.test(id)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const invoice = await stripe.invoices.retrieve(id);
    if (invoice.status === "paid") return NextResponse.json({ invoice: invoiceSummary(invoice) });
    if (invoice.status !== "open") return NextResponse.json({ error: "not_open" }, { status: 409 });
    return NextResponse.json({ invoice: invoiceSummary(await stripe.invoices.pay(id, { paid_out_of_band: true })) });
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}
