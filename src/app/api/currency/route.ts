import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { customerCurrency } from "@/lib/client-currency";
import { currencyForCountry } from "@/lib/pricing";

/**
 * `GET` - the currency to show prices in: a signed-in client's own (their billing country in Stripe), else by the country
 * the request came from (`x-vercel-ip-country`, set by Vercel; absent in `next dev`, which therefore shows dollars).
 * Euro in the European Union, dollars anywhere else. Display only - an order is priced by `/api/checkout`.
 */
export async function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country");
  let currency = currencyForCountry(country);
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    const stripe = getStripe();
    const admin = createAdminClient();
    if (auth.user && stripe && admin) {
      const { data: profile } = await admin.from("profiles").select("stripe_customer_id").eq("id", auth.user.id).maybeSingle();
      if (typeof profile?.stripe_customer_id === "string" && profile.stripe_customer_id) currency = await customerCurrency(stripe, profile.stripe_customer_id);
    }
  } catch {
    /* the country's currency stands */
  }
  return NextResponse.json({ currency }, { headers: { "cache-control": "private, no-store" } });
}
