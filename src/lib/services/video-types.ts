import { bunny, type BunnyVideo } from "@/lib/bunny-stream";
import type { PortfolioItem, PortfolioKey } from "@/lib/portfolio-grid";
import type { ProjectKey } from "@/lib/projects";

/*
 * The pages for one kind of video each (`/services/ai-video/<slug>`): which films they show and which case studies they
 * point to. The words are in `content/video-types/en.ts` (`t.videoTypes`), under the same keys - the keys of the home
 * page's package cards and of the portfolio's filters.
 *
 * No Bulgarian films here, spoken or written (the owner, 10-12-2026): the pages are for the international market. That is
 * why the only case study is MindGuard's - the others are built on Bulgarian ads - and why the real estate page waits for
 * films: Emblema's are Bulgarian. (Duo Energy's music video has Bulgarian on screen, MindGuard's app film Ukrainian.)
 */

export const VIDEO_TYPE_KEYS = ["tvAds", "corporate", "socialAds", "productVideos", "launchVideos", "explainerVideos", "motionGraphics", "brandMascots", "ugcAds", "realEstate", "musicVideos"] as const satisfies readonly PortfolioKey[];
export type VideoTypeKey = (typeof VIDEO_TYPE_KEYS)[number];

/** The service the pages sit under. */
export const VIDEO_TYPE_SERVICE = "ai-video";

export type VideoTypeFilm = { id: string; title: string };

export type VideoType = {
  slug: string;
  /** The hero's film, over the kind's still (`public/packages/<key>.webp`); `null` shows the still alone. */
  heroFilm: BunnyVideo | null;
  /** `null` is a "coming soon" frame: the place is kept for a film that is still to be chosen. */
  wide: (VideoTypeFilm | null)[];
  tall: (VideoTypeFilm | null)[];
  cases: ProjectKey[];
};

export const VIDEO_TYPES: Record<VideoTypeKey, VideoType> = {
  tvAds: {
    slug: "ai-commercials",
    heroFilm: bunny("360b7a78-a7f5-4acf-808f-93f560eca261"),
    wide: [
      { id: "b7bd4d28-a15f-46cc-a82e-800d9d4e3ee9", title: "Senko" },
      { id: "ca79ed29-dfe0-4594-aa66-769d9701a410", title: "BuyBest" },
      { id: "bc578b5f-b090-4c3a-bd18-1c1843d43f30", title: "Groupe Sinisco" },
      { id: "5b06ab4b-b780-4e11-96fe-571b71dfa9aa", title: "Titanium Wok" },
      { id: "62fdb93f-b714-4a4f-ba64-71b6da6e56a8", title: "Streetlight Tacos" },
      { id: "1dd9d4d5-4459-48d5-9891-207b3bb9da5c", title: "iSupport" },
      { id: "c5badecd-b067-4b81-bb07-b4bcdcd54713", title: "Saffier Juweliers" },
    ],
    tall: [],
    cases: [],
  },
  corporate: {
    slug: "corporate-videos",
    heroFilm: bunny("6f440f38-5b5b-4fd6-8b41-d56688a30ab4"),
    wide: [
      { id: "067fb3bd-0528-4972-bfba-5e0007f2e7c3", title: "MindGuard" },
      { id: "3fe879b1-3a7e-4adb-851d-7e6a04da71f9", title: "chargecloud" },
      { id: "dbb13635-0fda-4d13-8ff6-1a832cbc54af", title: "MindGuard" },
    ],
    tall: [],
    cases: ["mindguard"],
  },
  socialAds: {
    slug: "social-media-ads",
    heroFilm: bunny("bfcc7c3b-7b93-4a42-8ee2-5a19e5010d8c"),
    wide: [{ id: "c854ab2f-f388-481c-83d0-5aa73ddfbe67", title: "Hanstaiger" }],
    tall: [
      { id: "c544d68d-3579-4266-b9c7-dee9892b58f4", title: "PointRN" },
      { id: "c05cd30b-c3a2-4104-a9fd-70856df18c7c", title: "Raibranch" },
      { id: "0adbb91f-8ed4-4f26-a6e3-46efbe51fad2", title: "Together Local" },
    ],
    cases: [],
  },
  productVideos: {
    slug: "product-videos",
    heroFilm: bunny("ca79ed29-dfe0-4594-aa66-769d9701a410"),
    wide: [
      { id: "1dd9d4d5-4459-48d5-9891-207b3bb9da5c", title: "iSupport" },
      { id: "c5badecd-b067-4b81-bb07-b4bcdcd54713", title: "Saffier Juweliers" },
      { id: "5b06ab4b-b780-4e11-96fe-571b71dfa9aa", title: "Titanium Wok" },
    ],
    tall: [
      { id: "31b98802-fb3d-4698-8636-cda3f88ef769", title: "GL.iNet, Mudi V2" },
      { id: "f7e5360f-120b-4d39-b2bb-90cac2894081", title: "Shine Mafia" },
      { id: "52db242a-8417-4872-a729-31baa6af40bb", title: "SneedSpeed" },
    ],
    cases: [],
  },
  explainerVideos: {
    slug: "explainer-videos",
    heroFilm: bunny("12f1759a-23f3-4d1a-8723-66639b9d348f"),
    wide: [
      { id: "af9a43e0-c967-4f93-abc2-df82ca2f494b", title: "Iceheart" },
      { id: "12f1759a-23f3-4d1a-8723-66639b9d348f", title: "Iceheart, the short cut" },
    ],
    tall: [],
    cases: [],
  },
  launchVideos: {
    slug: "product-launch-videos",
    heroFilm: bunny("f7556ae8-ed63-43d5-b11a-4de81b3382f8"),
    wide: [
      { id: "f7556ae8-ed63-43d5-b11a-4de81b3382f8", title: "Software launch" },
      { id: "1dd9d4d5-4459-48d5-9891-207b3bb9da5c", title: "iSupport" },
    ],
    tall: [],
    cases: [],
  },
  brandMascots: {
    slug: "brand-mascots",
    heroFilm: bunny("b633c834-4cd0-4d14-8207-8fe5a61e3e8a"),
    wide: [{ id: "b633c834-4cd0-4d14-8207-8fe5a61e3e8a", title: "Ski resort mascot" }, null], // one more mascot film
    tall: [],
    cases: [],
  },
  motionGraphics: {
    slug: "motion-graphics",
    heroFilm: bunny("f3940b7f-7cbc-424f-a484-9f689ef13cc6"),
    wide: [{ id: "f3940b7f-7cbc-424f-a484-9f689ef13cc6", title: "Motion" }, null], // one more motion graphics film
    tall: [],
    cases: [],
  },
  ugcAds: {
    slug: "ai-ugc-ads",
    heroFilm: bunny("03a3e5bb-fc72-4dfc-889c-fd1d7756a391"),
    wide: [{ id: "03a3e5bb-fc72-4dfc-889c-fd1d7756a391", title: "Skincare demo" }],
    tall: [{ id: "0adbb91f-8ed4-4f26-a6e3-46efbe51fad2", title: "Together Local" }, null, null], // two more vertical UGC ads
    cases: [],
  },
  realEstate: {
    slug: "real-estate-videos",
    heroFilm: bunny("32bb5984-0c9e-4eed-9d9c-9fb83cb69347"),
    wide: [{ id: "32bb5984-0c9e-4eed-9d9c-9fb83cb69347", title: "LUXPAD" }, null], // one more real estate film
    tall: [],
    cases: [],
  },
  musicVideos: {
    slug: "music-videos",
    heroFilm: bunny("e1561aba-3712-4fbe-a709-f6e3e7adb65b"),
    wide: [{ id: "e1561aba-3712-4fbe-a709-f6e3e7adb65b", title: "Live performance" }, null],
    tall: [],
    cases: [],
  },
};

/** The pages a page links to at its foot: the next four in the list, round the end, so every page is linked equally often. */
export function relatedVideoTypes(key: VideoTypeKey): VideoTypeKey[] {
  const at = VIDEO_TYPE_KEYS.indexOf(key);
  return [1, 2, 3, 4].map((step) => VIDEO_TYPE_KEYS[(at + step) % VIDEO_TYPE_KEYS.length]);
}

/** The kind a URL slug stands for. */
export function videoTypeBySlug(slug: string): VideoTypeKey | undefined {
  return VIDEO_TYPE_KEYS.find((key) => VIDEO_TYPES[key].slug === slug);
}

export function isVideoTypeKey(value: string): value is VideoTypeKey {
  return (VIDEO_TYPE_KEYS as readonly string[]).includes(value);
}

/** A page's film as a portfolio tile. */
export function tileOf(key: VideoTypeKey, film: VideoTypeFilm, orientation: "wide" | "tall"): PortfolioItem {
  return { id: `film-${film.id}`, categories: [key], orientation, film: bunny(film.id) };
}
