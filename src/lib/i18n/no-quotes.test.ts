import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { en } from "./en";

/** Every string of the dictionary, with its path. */
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, child]) => strings(child, `${path}.${key}`));
  return [];
}

// The owner's rule (10-12-2026): Keplerbay sells plans at list prices - no quotes and no contact forms on the site.
describe("no quotes and no contact forms", () => {
  it("never mentions a quote in the copy", () => {
    const found = strings(en).filter(([, text]) => /\bquote(s|d)?\b|request a proposal/i.test(text));
    expect(found).toEqual([]);
  });

  it("has no contact endpoint", () => {
    expect(existsSync("src/app/api/contact/route.ts")).toBe(false);
  });
});
