// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { scrollToElementSettled } from "./smooth-scroll";

/** An element whose top is `top` px down the window. */
function elementAt(top: number): Element {
  const element = document.createElement("div");
  element.getBoundingClientRect = () => ({ top, bottom: top + 100, left: 0, right: 0, width: 0, height: 100, x: 0, y: top, toJSON: () => ({}) });
  return element;
}

describe("scrollToElementSettled", () => {
  const scrollTo = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    scrollTo.mockClear();
    vi.stubGlobal("scrollTo", scrollTo);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("jumps to the element, clear of the header, without the browser's glide", () => {
    scrollToElementSettled(() => elementAt(1200), { offset: -112 });
    vi.advanceTimersByTime(150);
    expect(scrollTo).toHaveBeenCalledWith({ top: 1088, behavior: "instant" });
  });

  it("looks again while the page settles: a target that moved is followed, one not there yet is waited for", () => {
    let target: Element | null = null;
    scrollToElementSettled(() => target, { offset: -112 });
    vi.advanceTimersByTime(150);
    expect(scrollTo).not.toHaveBeenCalled();
    target = elementAt(900);
    vi.advanceTimersByTime(300);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 788, behavior: "instant" });
    target = elementAt(1500);
    vi.advanceTimersByTime(400);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1388, behavior: "instant" });
  });

  it("stops as soon as the visitor scrolls themselves, and when cancelled", () => {
    scrollToElementSettled(() => elementAt(1200));
    window.dispatchEvent(new Event("wheel"));
    vi.advanceTimersByTime(3000);
    expect(scrollTo).not.toHaveBeenCalled();

    const cancel = scrollToElementSettled(() => elementAt(1200));
    cancel();
    vi.advanceTimersByTime(3000);
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
