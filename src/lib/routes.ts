import { localePath, localePrefix, type Language } from "@/lib/i18n/config";
import { VIDEO_TYPES, VIDEO_TYPE_SERVICE, type VideoTypeKey } from "@/lib/services/video-types";

/** Localized home path, matching locale segment routing. */
export function homePath(language: Language) {
  return localePath(language);
}

/** Localized contact page (the form, the email and the company details). */
export function contactProcessPath(language: Language) {
  return `${localePrefix(language)}/contact`;
}

/** Localized investor relations page (it took the place of the contact page). */
export function investorsPath(language: Language) {
  return `${localePrefix(language)}/investors`;
}

/** Localized training hub path. */
export function trainingPath(language: Language) {
  return `${localePrefix(language)}/training`;
}

/** Localized monthly plans page. */
export function pricingPath(language: Language) {
  return `${localePrefix(language)}/pricing`;
}

/** Where every "Get your plan" button goes: the price list, opened on the personal (Individual) plans - the owner's rule, 10-12-2026, for every general pricing button. Only a link about one named business plan, or a business client's own plan, opens the Business tab. */
/** The service for companies with their own video team: Keplerbay's agent workflow set up inside the company. */
export function teamAgentsPath(language: Language) {
  return `${localePrefix(language)}/services/ai-video-agents`;
}

export function planPath(language: Language) {
  return `${pricingPath(language)}?for=individual`;
}

/** The services hub: the AI video service, which lists every kind of video (`/services` redirects to it, `next.config.ts`). */
export function servicesPath(language: Language) {
  return servicePath(language, VIDEO_TYPE_SERVICE);
}

/** Localized path for a single service page. */
export function servicePath(language: Language, slug: string) {
  return `${localePrefix(language)}/services/${slug}`;
}

/** Localized path for the page of one kind of video (`/services/ai-video/ai-commercials`). */
export function videoTypePath(language: Language, key: VideoTypeKey) {
  return `${servicePath(language, VIDEO_TYPE_SERVICE)}/${VIDEO_TYPES[key].slug}`;
}

/** Localized portfolio page path. */
export function portfolioPath(language: Language) {
  return `${localePrefix(language)}/portfolio`;
}

/** Localized projects (case studies) hub path. */
export function projectsPath(language: Language) {
  return `${localePrefix(language)}/projects`;
}

/** Localized path for a single project case study. */
export function projectPath(language: Language, slug: string) {
  return `${localePrefix(language)}/projects/${slug}`;
}

/** Localized terms page path. */
export function termsPath(language: Language) {
  return `${localePrefix(language)}/terms`;
}

/** Localized refund policy path. */
export function refundsPath(language: Language) {
  return `${localePrefix(language)}/refunds`;
}

/** Localized privacy page path. */
export function privacyPath(language: Language) {
  return `${localePrefix(language)}/privacy`;
}

/**
 * hreflang alternates for a path suffix (e.g. `/contact`, `` for home): the English page, also as `x-default` (the
 * site is English only).
 */
export function localeAlternates(pathSuffix = "") {
  return {
    en: pathSuffix || "/",
    "x-default": pathSuffix || "/",
  };
}

export function accountPath(language: Language) {
  return `${localePrefix(language)}/account`;
}

export function myProjectsPath(language: Language) {
  return `${localePrefix(language)}/my-projects`;
}

/** The admin dashboard (team accounts only) - it was `/team`, which now redirects here. */
export function adminPath(language: Language) {
  return `${localePrefix(language)}/admin`;
}

/** The admin dashboard, by its old name (emails, menus). */
export const teamPath = adminPath;

export function careersPath(language: Language) {
  return `${localePrefix(language)}/careers`;
}

export function aboutPath(language: Language) {
  return `${localePrefix(language)}/about`;
}

/** One of the client's projects, on its own page. */
export function myProjectPath(language: Language, id: string) {
  return `${localePrefix(language)}/my-projects/${id}`;
}

/**
 * A path to come back to after signing in (`?next=` on the home page, the auth callback): a path on this site only -
 * starting with one `/`, no scheme, no backslash - or `null`, so the parameter can never bounce a visitor elsewhere.
 */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw || raw.length > 300 || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || /^\/[^/]*:/.test(raw)) return null;
  return raw;
}

/** The home page with the log-in popup open, returning the visitor to `next` once signed in. */
export function loginPath(language: Language, next: string) {
  return `${homePath(language)}?login=1&next=${encodeURIComponent(next)}`;
}
