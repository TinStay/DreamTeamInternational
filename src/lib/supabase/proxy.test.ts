// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/config", () => ({ supabaseConfigured: true }));
const getUser = vi.hoisted(() => vi.fn());
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({ auth: { getUser } }) }));

import { updateSession } from "./proxy";

const request = () => new NextRequest("https://www.keplerbay.com/en");
afterEach(() => void vi.useRealTimers());

it("answers within seconds when Supabase cannot be reached", async () => {
  vi.useFakeTimers();
  getUser.mockReturnValue(new Promise(() => {}));
  const response = updateSession(request());
  await vi.advanceTimersByTimeAsync(3000);
  expect((await response).status).toBe(200);
});

it("carries on when the session check fails", async () => {
  getUser.mockRejectedValue(new Error("fetch failed"));
  expect((await updateSession(request())).status).toBe(200);
});
