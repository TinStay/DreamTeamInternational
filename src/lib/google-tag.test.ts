import { beforeEach, describe, expect, it, vi } from "vitest";

const LIVE = "www.keplerbay.com";
const calls = () => ((window as { dataLayer?: IArguments[] }).dataLayer ?? []).map((entry) => Array.from(entry));
const configs = () => calls().filter((call) => call[0] === "config").map((call) => call[1]);
const lastUpdate = () => calls().filter((call) => call[0] === "consent" && call[1] === "update").at(-1)?.[2];

beforeEach(() => {
  vi.resetModules();
  delete (window as { dataLayer?: unknown[] }).dataLayer;
  document.head.innerHTML = "";
});

describe("googleTagPlan", () => {
  it("puts each Google product behind its own consent", async () => {
    const { googleTagPlan } = await import("./google-tag");
    expect(googleTagPlan({ analytics: true, marketing: false }, { gpc: false, host: LIVE })).toEqual({ ads: false, analytics: true });
    expect(googleTagPlan({ analytics: false, marketing: true }, { gpc: false, host: LIVE })).toEqual({ ads: true, analytics: false });
  });

  it("lets a Global Privacy Control signal switch advertising off, whatever was accepted", async () => {
    const { googleTagPlan } = await import("./google-tag");
    expect(googleTagPlan({ analytics: true, marketing: true }, { gpc: true, host: LIVE })).toEqual({ ads: false, analytics: true });
  });

  it("does not count visits outside the live site", async () => {
    const { googleTagPlan } = await import("./google-tag");
    expect(googleTagPlan({ analytics: true, marketing: false }, { gpc: false, host: "localhost" }).analytics).toBe(false);
  });
});

describe("applyGoogleTag", () => {
  it("loads nothing without consent", async () => {
    const { applyGoogleTag } = await import("./google-tag");
    applyGoogleTag({ ads: false, analytics: false });
    expect(calls()).toEqual([]);
    expect(document.querySelector("script")).toBeNull();
  });

  it("runs Analytics alone with the ad signals denied", async () => {
    const { applyGoogleTag, GOOGLE_ANALYTICS_ID } = await import("./google-tag");
    applyGoogleTag({ ads: false, analytics: true });
    expect(calls()[0].slice(0, 2)).toEqual(["consent", "default"]);
    expect(lastUpdate()).toMatchObject({ ad_storage: "denied", ad_user_data: "denied", analytics_storage: "granted" });
    expect(configs()).toEqual([GOOGLE_ANALYTICS_ID]);
    expect(calls().at(-1)?.[2]).toMatchObject({ allow_google_signals: false });
  });

  it("adds Ads later without a second script or a second Analytics page view", async () => {
    const { applyGoogleTag, GOOGLE_ADS_ID, GOOGLE_ANALYTICS_ID } = await import("./google-tag");
    applyGoogleTag({ ads: false, analytics: true });
    applyGoogleTag({ ads: true, analytics: true });
    expect(configs()).toEqual([GOOGLE_ANALYTICS_ID, GOOGLE_ADS_ID]);
    expect(lastUpdate()).toMatchObject({ ad_storage: "granted", analytics_storage: "granted" });
    expect(document.querySelectorAll("script")).toHaveLength(1);
  });
});
