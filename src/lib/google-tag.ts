import { SITE_URL } from "@/lib/seo";
import type { ConsentChoice } from "@/lib/consent";

/*
 * The Google tag (gtag.js) - one script for two products, each behind its own consent:
 * Google Analytics 4 with **analytics** consent, Google Ads with **marketing** consent.
 * Consent Mode v2, basic form: gtag.js is not loaded at all until one of the two is granted; then the default
 * (everything denied) and the visitor's choice are queued before the first `config`, so Google records the consent as
 * the visitor's own. Nothing here is in the server HTML.
 */

/** The Google Ads account. */
export const GOOGLE_ADS_ID = "AW-18108686547";
/** The GA4 property "Keplerbay" (web stream https://www.keplerbay.com). A measurement id is public by design. */
export const GOOGLE_ANALYTICS_ID = "G-NFYM8R1SW9";

const SCRIPT_ID = "google-tag";

type TagWindow = Window & { dataLayer?: unknown[] };

/** What the choice lets Google do. A Global Privacy Control signal overrides marketing; GA4 counts the live site only. */
export function googleTagPlan(choice: ConsentChoice, { gpc, host }: { gpc: boolean; host: string }) {
  return {
    ads: choice.marketing && !gpc,
    analytics: choice.analytics && host === new URL(SITE_URL).hostname,
  };
}

const configured = new Set<string>();

/** Queues the consent and the products it allows, and loads gtag.js once. Safe to call again when the choice widens. */
export function applyGoogleTag(plan: { ads: boolean; analytics: boolean }, win: TagWindow = window, doc: Document = document): void {
  if (!plan.ads && !plan.analytics) return;
  const layer = (win.dataLayer ??= []);
  // gtag.js reads the `arguments` object itself - a plain array is ignored.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  }
  const first = configured.size === 0;
  if (first) {
    gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
  }
  const ads = plan.ads ? "granted" : "denied";
  gtag("consent", "update", { ad_storage: ads, ad_user_data: ads, ad_personalization: ads, analytics_storage: plan.analytics ? "granted" : "denied" });
  if (first) gtag("js", new Date());

  const ids: string[] = [];
  if (plan.analytics) ids.push(GOOGLE_ANALYTICS_ID);
  if (plan.ads) ids.push(GOOGLE_ADS_ID);
  for (const id of ids) {
    if (configured.has(id)) continue;
    configured.add(id);
    // Without marketing consent GA4 keeps its advertising features (Google signals, ad personalisation) off.
    if (id === GOOGLE_ANALYTICS_ID && !plan.ads) {
      gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    } else {
      gtag("config", id);
    }
  }

  if (!doc.getElementById(SCRIPT_ID)) {
    const script = doc.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ids[0]}`;
    doc.head.appendChild(script);
  }
}
