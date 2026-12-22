import type Stripe from "stripe";
import { PLAN_SECONDS } from "@/lib/credits";
import type { PlanKey } from "@/lib/pricing";
import { createAdminClient } from "@/lib/supabase/admin";
import { subscriptionRow } from "@/lib/subscriptions";
import { planForPrice, planPriceOf } from "@/lib/subscription-events";
import { renewalReminderEmail } from "@/lib/email/subscription-emails";
import { sendEmail } from "@/lib/email/send";

/** How long before an annual plan renews its client is reminded (California's rule for annual plans: 15 to 45 days). */
export const RENEWAL_REMINDER_DAYS = 30;

/** On the subscription in Stripe: the renewal (its date) the client was already reminded of. */
const REMINDED = "renewal_reminded";

/**
 * Emails every client whose **annual** plan renews within `RENEWAL_REMINDER_DAYS` - the reminder the terms promise. Run by
 * the daily job. Ours, because Stripe sends its own renewal reminder only for plans that charge a card, never for plans
 * paid by an emailed invoice. **Once per renewal**: the date is written on the subscription after the email has gone out, so
 * a failed email is tried again the next day. Cancelled plans and monthly ones get none. Returns how many went out.
 */
export async function sendRenewalReminders(stripe: Stripe, now: Date, origin: string): Promise<number> {
  const admin = createAdminClient();
  if (!admin) return 0;
  let sent = 0;
  for await (const sub of stripe.subscriptions.list({ status: "active", limit: 100 })) {
    try {
      const row = subscriptionRow(sub);
      const price = planPriceOf(sub.items as unknown as Parameters<typeof planPriceOf>[0]);
      if (!row?.current_period_end || price?.interval !== "year" || sub.cancel_at_period_end || sub.cancel_at) continue;
      const left = new Date(row.current_period_end).getTime() - now.getTime();
      if (left <= 0 || left > RENEWAL_REMINDER_DAYS * 86_400_000) continue;
      const renewal = row.current_period_end.slice(0, 10);
      if (sub.metadata?.[REMINDED] === renewal) continue;

      const { data: profile } = await admin.from("profiles").select("email, full_name").eq("id", row.user_id).maybeSingle();
      const email = profile?.email as string | null | undefined;
      if (!email) continue;
      const planKey = planForPrice(price) ?? (row.plan_key && row.plan_key in PLAN_SECONDS ? (row.plan_key as PlanKey) : null);
      const result = await sendEmail({
        to: email,
        ...renewalReminderEmail(
          { planKey, price, periodEnd: row.current_period_end, subscriptionId: sub.id, livemode: sub.livemode, currency: row.currency },
          (profile?.full_name as string | null | undefined) ?? null,
          origin,
        ),
        idempotencyKey: `renewal:${sub.id}:${renewal}`,
        tags: [{ name: "kind", value: "subscription_renewing" }],
      });
      if (!result.ok) continue;
      sent += 1;
      await stripe.subscriptions.update(sub.id, { metadata: { [REMINDED]: renewal } });
    } catch (err) {
      console.error("renewal reminder failed", sub.id, err);
    }
  }
  return sent;
}
