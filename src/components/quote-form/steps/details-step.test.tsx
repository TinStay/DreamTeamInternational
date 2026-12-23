import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DetailsStep } from "./details-step";
import { LanguageProvider } from "@/lib/i18n/language-context";
import { QUOTE_FORM_DEFAULTS } from "@/lib/quote-form/constants";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/en/my-projects" }));

/** Normal delivery is in the price; an earlier date is a paid express request on the project, never a free pick here. */
describe("the project form's deadline", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 24, 15) });
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 404 })));
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("offers no date sooner than 10 days from today, and says what a sooner one costs", () => {
    const { container } = render(
      <LanguageProvider>
        <DetailsStep data={{ ...QUOTE_FORM_DEFAULTS, service: "video" }} update={vi.fn()} />
      </LanguageProvider>
    );
    expect(container.querySelector("time")?.getAttribute("datetime")).toBe("2027-01-03");
    expect((screen.getByRole("button", { name: "Previous week" }) as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText(/express delivery on its page. It costs \$50 for each day sooner/)).toBeTruthy();
  });
});
