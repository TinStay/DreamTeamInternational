import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { isTeamUser } from "@/lib/team";
import { bulgarianInvoiceHtml } from "@/lib/invoice-bg-copy";

export const runtime = "nodejs";

/**
 * `GET ?id=in_...` - the Bulgarian copy of an invoice (`lib/invoice-bg-copy.ts`), as a printable page. The team only:
 * it is the company's own record, for the accountant - the client keeps the invoice Stripe sent them.
 */
export async function GET(request: Request) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not_signed_in" }, { status: 401 });
  if (!isTeamUser(auth.user)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^in_[A-Za-z0-9]{8,64}$/.test(id)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const invoice = await stripe.invoices.retrieve(id, { expand: ["customer"] });
    return new NextResponse(bulgarianInvoiceHtml(invoice), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex" },
    });
  } catch {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
}
