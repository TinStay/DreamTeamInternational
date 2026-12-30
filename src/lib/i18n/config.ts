// Server-safe i18n config. No "use client" / React imports here, so it can be
// used from Server Components (e.g. generateMetadata, generateStaticParams) as
// well as from the client-side LanguageProvider.
import { en } from "./en";

/** Supported locales. The International site is English only (the Bulgarian site lives in the original repo); `/bg/*`
 * links redirect to their English page (`next.config.ts`). */
export const LOCALES = ["en"] as const;
export type Language = (typeof LOCALES)[number];
export type Dictionary = typeof en;

export const dictionaries: Record<Language, Dictionary> = { en };

/** The language served without a prefix: English pages are `/pricing`, never `/en/pricing` (the owner, 28-12-2026). A later
 * language gets its own prefix (`/de/pricing`). Inside the app the pages still live under `[lang]`: `next.config.ts`
 * rewrites `/pricing` to `/en/pricing` and redirects the old `/en/...` addresses to the short ones. */
export const DEFAULT_LOCALE: Language = "en";

/** What a language puts in front of a path: nothing for English, `/de` for German. */
export function localePrefix(lang: Language): string {
  return lang === DEFAULT_LOCALE ? "" : `/${lang}`;
}

/** The address of a page: `localePath("en", "/pricing")` is `/pricing`, and the home page is `/`. */
export function localePath(lang: Language, suffix = ""): string {
  return `${localePrefix(lang)}${suffix}` || "/";
}

/** A pathname as the visitor sees it: without the default language's prefix. A prerendered page reports `/en/pricing`
 * on the server and `/pricing` in the browser (the rewrite), so everything that reads the pathname reads it through this. */
export function publicPathname(pathname: string | null | undefined): string {
  const path = pathname || "/";
  const prefix = `/${DEFAULT_LOCALE}`;
  if (path === prefix) return "/";
  return path.startsWith(`${prefix}/`) ? path.slice(prefix.length) : path;
}

/** Runtime guard that also narrows `value` to `Language`. */
export function isLocale(value: string): value is Language {
  return (LOCALES as readonly string[]).includes(value);
}

/** Localized dictionary for a known locale. */
export function getDictionary(lang: Language): Dictionary {
  return dictionaries[lang];
}
