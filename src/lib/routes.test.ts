import { describe, expect, it } from "vitest";
import { loginPath, planPath, safeNextPath } from "@/lib/routes";

describe("safeNextPath", () => {
  it("keeps a path on this site", () => {
    expect(safeNextPath("/my-projects/abc?action=approve")).toBe("/my-projects/abc?action=approve");
  });

  it("refuses anything that could leave the site", () => {
    for (const bad of ["https://evil.example", "//evil.example", String.raw`/\evil.example`, "javascript:alert(1)", "/x:y", "", null, undefined]) {
      expect(safeNextPath(bad)).toBeNull();
    }
  });

  it("builds the log-in link that returns to it", () => {
    expect(loginPath("en", "/team?project=1")).toBe("/?login=1&next=%2Fteam%3Fproject%3D1");
  });
});

describe("planPath", () => {
  it("opens the price list on the personal plans (the owner's rule)", () => {
    expect(planPath("en")).toBe("/pricing?for=individual");
  });
});

describe("addresses without a language prefix", () => {
  it("English pages have no /en, and the home page is /", async () => {
    const { localePath, publicPathname } = await import("@/lib/i18n/config");
    const { homePath, pricingPath, myProjectPath, localeAlternates } = await import("@/lib/routes");
    expect(homePath("en")).toBe("/");
    expect(pricingPath("en")).toBe("/pricing");
    expect(myProjectPath("en", "p1")).toBe("/my-projects/p1");
    expect(localePath("en", "/about")).toBe("/about");
    expect(localeAlternates()).toEqual({ en: "/", "x-default": "/" });
    expect(localeAlternates("/pricing").en).toBe("/pricing");
    // What a prerendered page reports on the server, and what the browser shows, read as the same path.
    expect(publicPathname("/en/pricing")).toBe("/pricing");
    expect(publicPathname("/pricing")).toBe("/pricing");
    expect(publicPathname("/en")).toBe("/");
    expect(publicPathname("/enterprise")).toBe("/enterprise");
    expect(publicPathname(null)).toBe("/");
  });
});
