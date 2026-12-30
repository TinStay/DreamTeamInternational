import type { MetadataRoute } from "next";
import { localePath } from "@/lib/i18n/config";
import { LOCALES, getDictionary, type Language } from "@/lib/i18n/config";
import { youtubeThumbnailUrl } from "@/lib/portfolio-highlights";
import { LISTED_PROJECTS, PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/seo";
import { SERVICE_SLUGS } from "@/lib/services/constants";
import { VIDEO_TYPES, VIDEO_TYPE_KEYS, VIDEO_TYPE_SERVICE } from "@/lib/services/video-types";

/*
 * Every indexable page in both locales, each with its hreflang set
 * (`bg`, `en` and `x-default` - the English page, where `/` sends a visitor
 * whose browser is not Bulgarian), and a video entry on each case study
 * whose film is on YouTube (title, poster, embed), so Google's video index
 * knows the films are ours. The service pages were missing here for a
 * while - the list is built from the same slug catalogues the routes use.
 */

/** Path suffixes (relative to a locale root) that should be indexed. */
const PATHS: readonly string[] = [
  "",
  ...SERVICE_SLUGS.map((slug) => `/services/${slug}`),
  ...VIDEO_TYPE_KEYS.map((key) => `/services/${VIDEO_TYPE_SERVICE}/${VIDEO_TYPES[key].slug}`),
  "/projects",
  ...LISTED_PROJECTS.map((project) => `/projects/${project.id}`),
  "/portfolio",
  // Training is off the site's menus for now (its pages are not indexed): /training, /training/individual, /training/team.
  "/pricing",
  "/about",
  "/careers",
  "/services/ai-video-agents",
  "/investors",
  "/contact",
  "/privacy",
  "/terms",
  "/refunds",
];

function priorityFor(path: string) {
  if (path === "") return 1;
  if (path === "/pricing" || path.startsWith("/services") || path.startsWith("/projects")) return 0.9;
  if (path === "/portfolio") return 0.8;
  if (path === "/investors") return 0.5;
  return 0.4;
}

/** The case study's film for the video sitemap - only the ones on YouTube (Bunny posters are referer-gated). */
function videosFor(path: string, lang: Language) {
  const project = PROJECTS.find((candidate) => path === `/projects/${candidate.id}` && candidate.videoId);
  if (!project?.videoId) return undefined;
  const item = getDictionary(lang).projects.items[project.id];
  return [
    {
      title: `${item.name} — ${item.headline}`,
      description: item.description,
      thumbnail_loc: youtubeThumbnailUrl(project.videoId),
      player_loc: `https://www.youtube.com/embed/${project.videoId}`,
      family_friendly: "yes" as const,
      requires_subscription: "no" as const,
      live: "no" as const,
      ...(project.published ? { publication_date: project.published } : {}),
    },
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return LOCALES.flatMap((lang) =>
    PATHS.map((path) => ({
      url: `${SITE_URL}${localePath(lang, path)}`,
      lastModified,
      changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
      priority: priorityFor(path),
      alternates: {
        languages: {
          en: `${SITE_URL}${localePath("en", path)}`,
          "x-default": `${SITE_URL}${localePath("en", path)}`,
        },
      },
      videos: videosFor(path, lang),
    }))
  );
}
