"use client";

import { useEffect } from "react";
import Script from "next/script";
import { globalPrivacyControl, useConsent } from "@/lib/consent";
import { applyGoogleTag, googleTagPlan } from "@/lib/google-tag";

/*
 * The consent-gated tags: Google Analytics with analytics consent, Google Ads and the OpenAI pixel with marketing
 * consent (`useConsent`). Nothing here is in the server HTML, so a visitor who declines - or has not answered yet -
 * never loads Google or OpenAI at all. They start right after "Accept" without a reload; withdrawing consent reloads
 * the page (see the banner), so a loaded tag never outlives its consent.
 * A Global Privacy Control signal is an opt-out of targeted advertising under US state law - it overrides "Accept" for
 * the marketing tags.
 */

const OPENAI_PIXEL_ID = "9vxEQCFdaKzy9yXADo8cMC";

export function TrackingScripts() {
  const consent = useConsent();
  const analytics = consent?.analytics ?? false;
  const marketing = consent?.marketing ?? false;

  useEffect(() => {
    // A conversion (e.g. a submitted form) needs its label from Ads - `gtag('event', 'conversion', { send_to:
    // 'AW-18108686547/<label>' })` beside `trackLeadCreated` once there is one.
    applyGoogleTag(googleTagPlan({ analytics, marketing }, { gpc: globalPrivacyControl(), host: location.hostname }));
  }, [analytics, marketing]);

  // (`consent` is undefined on the server and while hydrating, so `navigator` is only read on the client.)
  if (!marketing || globalPrivacyControl()) return null;
  return (
    // OpenAI conversion pixel (oaiq). Vendor snippet as shipped: it stubs `window.oaiq` with a command queue,
    // then injects the real SDK, so calls fired before the SDK lands (`lib/openai-pixel.ts`) are replayed.
    <Script id="openai-pixel" strategy="afterInteractive">
      {`!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f)}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"${OPENAI_PIXEL_ID}"});`}
    </Script>
  );
}
