"use client";

import { usePathname } from "next/navigation";
import { publicPathname } from "@/lib/i18n/config";

/**
 * The pathname as the visitor sees it (`/pricing`), the same on the server and in the browser. Use it instead of
 * `usePathname()`: an English page is prerendered as `/en/pricing` and served at `/pricing` by a rewrite, so the raw
 * hook gives two answers and the page would not hydrate cleanly.
 */
export function usePublicPathname(): string {
  return publicPathname(usePathname());
}
