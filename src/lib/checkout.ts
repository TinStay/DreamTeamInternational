import { PLAN_SECONDS } from "@/lib/credits";
import { ONE_TIME, PLANS, oneTimeCost, planPrice, planPricing, validOneTimeSecs, type Billing, type Currency, type PlanKey } from "@/lib/pricing";

/** What a pack costs and gives, worked out on the server from `lib/pricing.ts` - the browser never sends a price. */
export type CheckoutSpec = {
  planKey: PlanKey;
  /** Cents of `currency`. */
  amountCents: number;
  /** Dollars, or euro for a client in the European Union. */
  currency: Currency;
  /** A single payment (Personal) - otherwise a subscription. */
  oneTime: boolean;
  interval: "month" | "year";
  /** Video seconds credited per payment (a year of them on annual billing). */
  seconds: number;
};

const ALL = [...PLANS.individual, ...PLANS.business];

/**
 * The checkout for a plan: a subscription by its billing, or a one-time video by its length - `oneTimeSecs`, the
 * Personal card's slider (20 seconds when absent); a length off the slider's steps is refused (`null`), never rounded.
 */
export function checkoutFor(planKey: string, billing: string, oneTimeSecs?: unknown, currency: Currency = "usd"): CheckoutSpec | null {
  const plan = ALL.find((p) => p.key === planKey);
  const price = plan ? planPrice(plan, currency) : undefined;
  if (!plan || plan.custom || price == null) return null;
  const perPack = PLAN_SECONDS[plan.key];
  if (!perPack) return null;
  if (plan.oneTime) {
    const secs = oneTimeSecs === undefined || oneTimeSecs === null ? ONE_TIME.baseSecs : validOneTimeSecs(oneTimeSecs);
    if (secs === null) return null;
    return { planKey: plan.key, amountCents: Math.round(oneTimeCost(secs, currency) * 100), currency, oneTime: true, interval: "month", seconds: secs };
  }
  if (billing === "annual") {
    return { planKey: plan.key, amountCents: planPricing(price, "annual").annualTotal * 100, currency, oneTime: false, interval: "year", seconds: perPack * 12 };
  }
  return { planKey: plan.key, amountCents: price * 100, currency, oneTime: false, interval: "month", seconds: perPack };
}

export const isBilling = (v: unknown): v is Billing => v === "monthly" || v === "annual";
