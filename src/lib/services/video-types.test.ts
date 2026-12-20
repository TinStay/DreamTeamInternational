import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { getDictionary } from "@/lib/i18n/config";
import { llmsIndex } from "@/lib/llms";
import { PLANS, formatPrice } from "@/lib/pricing";
import { videoTypePath } from "@/lib/routes";
import { organizationGraph, videoTypeGraph } from "@/lib/seo-graph";
import { VIDEO_TYPES, VIDEO_TYPE_KEYS, relatedVideoTypes, videoTypeBySlug } from "./video-types";

const t = getDictionary("en");
const pages = VIDEO_TYPE_KEYS.map((key) => ({ key, copy: t.videoTypes.pages[key] }));
const local = PLANS.business.find((plan) => plan.key === "local")!;
const brand = PLANS.business.find((plan) => plan.key === "brand")!;

describe("the video type pages", () => {
  it("fit Google's title and description, each page its own", () => {
    for (const { copy } of pages) {
      expect(copy.metaTitle.length, copy.metaTitle).toBeLessThanOrEqual(60);
      expect(copy.metaDescription.length, copy.metaDescription).toBeGreaterThanOrEqual(110);
      expect(copy.metaDescription.length, copy.metaDescription).toBeLessThanOrEqual(165);
    }
    expect(new Set(pages.map(({ copy }) => copy.metaTitle)).size).toBe(pages.length);
    const answers = pages.flatMap(({ copy }) => [...copy.intro, ...copy.faq.map((item) => item.a)]);
    expect(new Set(answers).size).toBe(answers.length);
  });

  it("quote the Business plans as they are sold - an Individual plan may not advertise a business", () => {
    expect(t.plans.tiers.local.volume).toBe("1.5 min");
    expect(t.plans.tiers.brand.volume).toBe("3 min");
    for (const { copy } of pages) {
      expect(copy.price.a).toContain(formatPrice(local.price!));
      expect(copy.price.a).toContain(formatPrice(brand.price!));
      for (const plan of PLANS.individual) expect(JSON.stringify(copy)).not.toContain(formatPrice(plan.price!));
    }
  });

  it("name three buyers each, a Business plan for all but an artist's own music", () => {
    const business = PLANS.business.map((plan) => plan.key as string);
    for (const { key, copy } of pages) {
      expect(copy.buyers).toHaveLength(3);
      const others = copy.buyers.map((buyer) => buyer.plan).filter((plan) => !business.includes(plan));
      expect(others, key).toEqual(key === "musicVideos" ? ["pro"] : []);
    }
  });

  it("are linked from each other evenly", () => {
    const links = VIDEO_TYPE_KEYS.flatMap(relatedVideoTypes);
    for (const key of VIDEO_TYPE_KEYS) {
      expect(relatedVideoTypes(key)).not.toContain(key);
      expect(links.filter((link) => link === key)).toHaveLength(4);
    }
  });

  it("never call the company an agency", () => {
    expect(JSON.stringify(t.videoTypes).toLowerCase()).not.toContain("agency");
  });

  it("are found by their slug, with a still for the hero", () => {
    for (const key of VIDEO_TYPE_KEYS) {
      expect(videoTypeBySlug(VIDEO_TYPES[key].slug)).toBe(key);
      expect(existsSync(`public/packages/${key}.webp`)).toBe(true);
    }
    expect(videoTypeBySlug("nope")).toBeUndefined();
  });

  it("show no Bulgarian film or case study", () => {
    // Films checked by ear on 10-12-2026: Plasico, ERIA, the old DreamTeam ad.
    // Duo Energy's music video and MindGuard's app film have Bulgarian / Ukrainian on screen.
    const bulgarian = ["06e5ee18-4676-4d7c-9d34-476b8328d756", "973736cf-0b6c-417e-b0fe-45c5e2dfa14b", "481d2093-0dc0-44db-bda4-4d562c20d8fe", "c2a94cde-3bd4-46e8-8520-c58adf837b3c", "d856fe05-54ae-4955-9043-c4eebc9208a4"];
    for (const key of VIDEO_TYPE_KEYS) {
      const { heroFilm, wide, tall, cases } = VIDEO_TYPES[key];
      for (const id of [heroFilm?.id, ...[...wide, ...tall].map((film) => film?.id)]) expect(bulgarian).not.toContain(id);
      expect(cases.filter((id) => id !== "mindguard")).toEqual([]);
    }
  });

  it("are in the sitemap, the AI brief and the structured data", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const key of VIDEO_TYPE_KEYS) {
      const url = `https://www.keplerbay.com${videoTypePath("en", key)}`;
      expect(urls).toContain(url);
      expect(llmsIndex()).toContain(url);
      expect(JSON.stringify(videoTypeGraph("en", key))).toContain(`${url}#service`);
    }
  });
});

describe("Keplerbay stands apart from DreamTeam", () => {
  it("names or links nothing of DreamTeam's in what search engines and assistants read", () => {
    const read = [JSON.stringify(t), llmsIndex(), JSON.stringify(organizationGraph("en"))].join(" ").toLowerCase();
    for (const trace of ["dreamteam", "dream team", "dream-team", "clutch", "maps.app.goo.gl"]) expect(read).not.toContain(trace);
  });
});
