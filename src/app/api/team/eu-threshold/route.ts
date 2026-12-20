import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { isTeamUser } from "@/lib/team";
import { EU_THRESHOLD_EUR_CENTS, euSalesTotal } from "@/lib/eu-threshold";

export const runtime = "nodejs";

/** `GET` - this year's sales to EU clients without a VAT number, against the 10,000 euro limit (the team only). */
export async function GET() {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  if (!isTeamUser(auth.user)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  try {
    const total = await euSalesTotal(stripe);
    return NextResponse.json({ ...total, limitEurCents: EU_THRESHOLD_EUR_CENTS }, { headers: { "cache-control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "stripe" }, { status: 502 });
  }
}
