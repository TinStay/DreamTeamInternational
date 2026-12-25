import { describe, expect, it } from "vitest";
import { isTooLarge } from "./storage";

describe("isTooLarge", () => {
  it("knows both ways Storage says a file is over the limit", () => {
    expect(isTooLarge(413, "")).toBe(true);
    expect(isTooLarge(400, '{"statusCode":"413","error":"Payload too large","message":"The object exceeded the maximum allowed size"}')).toBe(true);
  });

  it("leaves every other failure alone", () => {
    expect(isTooLarge(403, '{"statusCode":"403","message":"new row violates row-level security policy"}')).toBe(false);
    expect(isTooLarge(500, "")).toBe(false);
  });
});
