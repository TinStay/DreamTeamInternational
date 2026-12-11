/*
 * The services with a page under `/services/<slug>`. Only AI video for now (the owner, 10-12-2026: Keplerbay sells video
 * only); the brand mascot, image and automation services are in the git history before that day. The kinds of video, each
 * with its own page under the AI video one, are in `video-types.ts`.
 */

/** Stable icon paths - the service identifiers (an item in `t.services.items` has no separate id). */
export const SERVICE_ICONS = {
  video: "/services/icons/ai_video.png",
} as const;

/** URL slug per service, keyed to the stable icon path. */
export const SERVICE_SLUG_BY_ICON: Record<string, string> = {
  [SERVICE_ICONS.video]: "ai-video",
};

const SERVICE_ICON_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(SERVICE_SLUG_BY_ICON).map(([icon, slug]) => [slug, icon])
);

/** All service slugs. */
export const SERVICE_SLUGS = Object.values(SERVICE_SLUG_BY_ICON);

/** Slug for a service, looked up by its icon path (the stable identifier). */
export function getServiceSlug(iconSrc: string): string | undefined {
  return SERVICE_SLUG_BY_ICON[iconSrc];
}

/** Icon path (service identifier) for a URL slug. */
export function getServiceIconBySlug(slug: string): string | undefined {
  return SERVICE_ICON_BY_SLUG[slug];
}
