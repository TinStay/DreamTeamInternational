import { describe, expect, it } from "vitest";
import { discountPercent, discounted } from "./discount";
import { FORMAT_OPTIONS, filmCost, isAllowedBriefFile } from "./quote-form/constants";
import { PLAN_REVISIONS } from "./pricing";
import { getDictionary } from "./i18n/config";

describe("the launch discount", () => {
  it("knows its code however it is typed, and no other", () => {
    expect(discountPercent("launch 20")).toBe(20);
    for (const wrong of ["LAUNCH2", "", null, 20]) expect(discountPercent(wrong)).toBeNull();
  });
  it("rounds to the cent", () => {
    expect(discounted(38900, 20)).toBe(31120);
    expect(discounted(9999, 20)).toBe(7999);
  });
});

describe("the project form's rules", () => {
  it("counts the length once for every format", () => {
    expect(filmCost(20, ["vertical"])).toBe(20);
    expect(filmCost(20, ["vertical", "horizontal", "square"])).toBe(60);
    const names = getDictionary("en").quoteForm.video.formats as Record<string, unknown>;
    for (const option of FORMAT_OPTIONS) expect(names[option.key], option.key).toBeDefined();
  });
  it("takes the usual files and refuses programs", () => {
    expect(isAllowedBriefFile("Logo.PNG")).toBe(true);
    expect(isAllowedBriefFile("setup.exe")).toBe(false);
  });
  it("gives the revisions the pricing page promises", () => {
    const tiers = getDictionary("en").plans.tiers as Record<string, { features: string[] }>;
    for (const [plan, count] of Object.entries(PLAN_REVISIONS)) expect(tiers[plan].features.join(" "), plan).toMatch(new RegExp(`${count}\\+? (free )?revision`));
  });
});
