import { describe, expect, it } from "vitest";
import { hasLink, linkHref } from "./links";

describe("links a client pastes", () => {
  it("opens web links, with or without https", () => {
    expect(linkHref("https://drive.google.com/drive/folders/1a2B?usp=sharing")).toBe("https://drive.google.com/drive/folders/1a2B?usp=sharing");
    expect(linkHref("we.tl/t-abc123")).toBe("https://we.tl/t-abc123");
    expect(linkHref("dropbox.com/s/x.")).toBe("https://dropbox.com/s/x");
  });
  it("never opens anything else", () => {
    for (const word of ["logo.ai", "brief.pdf", "brand.zip", "javascript:alert(1)", "data:text/html,x", "hello", "3.5", "", "a@b.co", "https://"]) expect(linkHref(word), word).toBeNull();
  });
  it("finds a link among words", () => {
    expect(hasLink("The film: https://we.tl/t-abc")).toBe(true);
    expect(hasLink("I will send it later")).toBe(false);
  });
});
