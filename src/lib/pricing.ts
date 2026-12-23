/**
 * The plans on `/pricing` (the client's "AI Video Subscription Plans" file). Numbers live here, every word in the
 * dictionaries under `plans.tiers[key]`; a card's colour is its `tint` (`pricing-card.tsx`). Prices are in US dollars,
 * with a second list in **euro for clients in the European Union** (`EUR_PRICES`, the owner, 11-12-2026: the dollar
 * prices converted and rounded) - which list a client pays is their billing country's (`currencyForCountry`).
 *
 * Two audiences, switched by the page's toggle - individual and business - and two billings: monthly, or annual,
 * where a year costs ten months (two free - 17% off). A `oneTime` plan is a single order, a `custom` one is priced on a
 * call; neither changes with the billing. A plan with `secs` (its monthly seconds of video) also shows how much it
 * saves against ordering the same seconds one-time (`ONE_TIME`).
 */
export type Billing = "monthly" | "annual";
export type Audience = "individual" | "business";
export type PlanKey = "personal" | "creator" | "pro" | "local" | "brand" | "enterprise";
export type PlanTint = "gray" | "olive" | "maroon" | "navy";

export type Plan = {
  key: PlanKey;
  tint: PlanTint;
  /** US dollars per month (or the one-time price); absent for a custom plan. */
  price?: number;
  oneTime?: boolean;
  custom?: boolean;
  popular?: boolean;
  /** Seconds of video a month, for the "save vs one-time orders" tag. */
  secs?: number;
};

/** The two currencies the site sells in: dollars everywhere, euro in the European Union. */
export type Currency = "usd" | "eur";
export const isCurrency = (v: unknown): v is Currency => v === "usd" || v === "eur";

/** EU member states (ISO 3166-1 alpha-2), Bulgaria included: their clients are priced and invoiced in euro. */
export const EUR_COUNTRIES = new Set([
  "AT", "BE", "BG", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU", "IE", "IT",
  "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK",
]);

/** The currency a client in this country pays in: euro in the EU, dollars anywhere else (and while it is unknown). */
export function currencyForCountry(country: string | null | undefined): Currency {
  return EUR_COUNTRIES.has((country ?? "").trim().toUpperCase()) ? "eur" : "usd";
}

/** The euro price list: a plan's monthly price (the one-time video's base price for Personal). */
export const EUR_PRICES: Partial<Record<PlanKey, number>> = { personal: 279, creator: 359, pro: 579, local: 890, brand: 3190 };

/** A plan's list price in a currency; `undefined` for a custom plan. */
export function planPrice(plan: Plan, currency: Currency = "usd"): number | undefined {
  if (plan.price == null) return undefined;
  return currency === "eur" ? (EUR_PRICES[plan.key] ?? plan.price) : plan.price;
}

/**
 * The free revisions each plan's card promises. The database gives a new project the same number (`plan_revisions()`,
 * supabase/hardening.sql) - keep the two in step.
 */
export const PLAN_REVISIONS: Record<string, number> = { personal: 1, creator: 1, pro: 2, local: 2, brand: 3, enterprise: 4 };

/** The page's toggle order. */
export const AUDIENCES: Audience[] = ["individual", "business"];

export const PLANS: Record<Audience, Plan[]> = {
  individual: [
    { key: "personal", tint: "gray", price: 299, oneTime: true },
    { key: "creator", tint: "olive", price: 389, secs: 40, popular: true },
    { key: "pro", tint: "maroon", price: 629, secs: 60 },
  ],
  business: [
    { key: "local", tint: "gray", price: 990 },
    { key: "brand", tint: "navy", price: 3490, popular: true },
    { key: "enterprise", tint: "maroon", custom: true },
  ],
};

/**
 * A one-time order: $299 for up to 20 seconds, $119 for every 10 seconds more - chosen on the Personal card's slider in
 * steps of `step`, from `baseSecs` up to `maxSecs` (longer than that is a custom order).
 */
export const ONE_TIME = { base: 299, baseSecs: 20, extra: 119, step: 10, maxSecs: 120 };
/** The same order in euro: 279 for up to 20 seconds, 109 for every 10 seconds more. */
export const ONE_TIME_EUR = { base: 279, extra: 109 };

/** The length a one-time order may be: a whole step, between the base and the maximum - else `null`. */
export function validOneTimeSecs(secs: unknown): number | null {
  const n = typeof secs === "number" ? secs : Number.parseInt(String(secs ?? ""), 10);
  if (!Number.isInteger(n) || n < ONE_TIME.baseSecs || n > ONE_TIME.maxSecs || n % ONE_TIME.step !== 0) return null;
  return n;
}

/** Annual billing: pay for this many months, get twelve. */
export const ANNUAL_PAID_MONTHS = 10;

export function oneTimeCost(secs: number, currency: Currency = "usd") {
  const list = currency === "eur" ? ONE_TIME_EUR : ONE_TIME;
  return list.base + (Math.max(0, secs - ONE_TIME.baseSecs) / 10) * list.extra;
}

/** The numbers a subscription card shows for a billing. */
export function planPricing(price: number, billing: Billing) {
  const yearly = price * 12;
  const annualTotal = price * ANNUAL_PAID_MONTHS;
  const saved = yearly - annualTotal;
  return {
    perMonth: billing === "annual" ? annualTotal / 12 : price,
    annualTotal,
    saved,
    percent: Math.round((saved / yearly) * 100),
  };
}

/** The annual discount, for the toggle's tag ("17% off"). */
export const ANNUAL_PERCENT = Math.round(((12 - ANNUAL_PAID_MONTHS) / 12) * 100);

/** "$1,990" or "€1,990" - whole units, the same in both languages. */
export function formatPrice(amount: number, currency: Currency = "usd") {
  return `${currency === "eur" ? "€" : "$"}${Math.round(amount).toLocaleString("en-US")}`;
}
