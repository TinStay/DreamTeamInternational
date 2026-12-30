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

export const VIDEO_TYPE_KEYS = ["tvAds", "corporate", "socialAds", "productVideos", "launchVideos", "explainerVideos", "motionGraphics", "brandMascots", "ugcAds", "realEstate", "musicVideos", "trendVideos", "shortDramas", "bookTrailers"] as const satisfies readonly PortfolioKey[];
export type VideoTypeKey = (typeof VIDEO_TYPE_KEYS)[number];

/** The service the pages sit under. */
export const VIDEO_TYPE_SERVICE = "ai-video";

/** `ratio`: the film's own shape (width / height) when it is not its frame's 16:9 or 9:16 - the full player takes it.
 *  `player`: a film whose file is vertical though its picture is wide (black bars): it opens in the vertical player. */
export type VideoTypeFilm = { id: string; title: string; ratio?: number; player?: "tall" };

export type VideoType = {
  slug: string;
  /** The hero's film, over the kind's still (`public/packages/<key>.webp`); `null` shows the still alone. */
  heroFilm: BunnyVideo | null;
  /** `null` is a "coming soon" frame: the place is kept for a film that is still to be chosen. */
  wide: (VideoTypeFilm | null)[];
  /** The shape of the wide frames on this page when its films are not 16:9 (the trend videos are mostly 4:3). */
  wideFrame?: number;
  tall: (VideoTypeFilm | null)[];
  cases: ProjectKey[];
};

export const VIDEO_TYPES: Record<VideoTypeKey, VideoType> = {
  tvAds: {
    slug: "ai-commercials",
    heroFilm: bunny("360b7a78-a7f5-4acf-808f-93f560eca261"),
    // The owner's order (28-12-2026), LUXPAD added third. Senko was not named, so it stays at the end.
    // "Before Sunset", our own car film, took BuyBest's place on 29-12-2026 (BuyBest stays in the portfolio).
    wide: [
      { id: "5b06ab4b-b780-4e11-96fe-571b71dfa9aa", title: "Titanium Wok" },
      { id: "1dd9d4d5-4459-48d5-9891-207b3bb9da5c", title: "iSupport" },
      { id: "32bb5984-0c9e-4eed-9d9c-9fb83cb69347", title: "LUXPAD" },
      { id: "c5badecd-b067-4b81-bb07-b4bcdcd54713", title: "Saffier Juweliers" },
      { id: "62fdb93f-b714-4a4f-ba64-71b6da6e56a8", title: "Streetlight Tacos" },
      { id: "bc578b5f-b090-4c3a-bd18-1c1843d43f30", title: "Groupe Sinisco" },
      { id: "af6d6a1e-7792-4772-bbe5-06d67ff729de", title: "Before Sunset" },
      { id: "b7bd4d28-a15f-46cc-a82e-800d9d4e3ee9", title: "Senko" },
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
    // Vertical films only (the owner, 28-12-2026): SneedSpeed, Shine Mafia and GL.iNet took the wide Hanstaiger film's place.
    wide: [],
    tall: [
      { id: "52db242a-8417-4872-a729-31baa6af40bb", title: "SneedSpeed" },
      { id: "f7e5360f-120b-4d39-b2bb-90cac2894081", title: "Shine Mafia" },
      { id: "31b98802-fb3d-4698-8636-cda3f88ef769", title: "GL.iNet, Mudi V2" },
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
    // The vertical "what if" explainers (the owner, 28-12-2026), on the trend videos page too.
    tall: [
      { id: "cb3fae55-8f37-4f54-8e32-844241253f17", title: "What if a black hole appeared" },
      { id: "3edb47a2-054a-4ea9-8842-1bce07fae6de", title: "The war of the ants" },
      { id: "4f140914-a027-47bc-a224-bdf99758ed03", title: "What if the Sun exploded" },
      { id: "2aa557f8-b660-4617-a589-d01367b4a419", title: "1,000 years without humans" },
    ],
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
    // Nexal's panda came over from the DreamTeam site (the owner, 28-12-2026).
    wide: [
      { id: "b633c834-4cd0-4d14-8207-8fe5a61e3e8a", title: "Ski resort mascot" },
      { id: "be8c5092-43f1-4dec-ad10-377cbdba3290", title: "Nexal" },
    ],
    tall: [],
    cases: [],
  },
  motionGraphics: {
    slug: "motion-graphics",
    // Our own 30-second overview of Keplerbay (the owner, 29-12-2026: it took the place of the metal-letters film
    // `f3940b7f-...`, which he found not good enough). The same film plays on the About page.
    heroFilm: bunny("f85ef168-a6b4-4d75-89d6-4a4c2d0b94ca"),
    wide: [{ id: "f85ef168-a6b4-4d75-89d6-4a4c2d0b94ca", title: "Keplerbay in 30 seconds" }, null], // one more motion graphics film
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
    // Emblema's ERIA film (the owner, 28-12-2026) in the cut without its Bulgarian voiceover or the closing logo: music
    // and sound effects only, so it keeps the "no Bulgarian films" rule above.
    // NOVA ("Opening Day", our own film, 29-12-2026) leads: it is the newest, and the film in the home page's box.
    wide: [
      { id: "d10900c8-46a7-4681-848a-768389b0b2ab", title: "NOVA" },
      { id: "32bb5984-0c9e-4eed-9d9c-9fb83cb69347", title: "LUXPAD" },
      { id: "c6ca41d8-a9a0-4382-8d4e-0d572dc75d7d", title: "LUXPAD, second film" },
      { id: "398c1693-14dd-45e3-8202-13875d8ce155", title: "Emblema, ERIA" },
    ],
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
  // Trend videos (the owner, 28-12-2026): the formats the team has tested - Neanderthals and mummies in modern life
  // (4:3 films and one square, shown in the wide frames), a battle (a wide picture inside a vertical file with black
  // bars, so it stands in a wide frame, which crops the bars away - and stays off the social ads page, whose films are
  // all full vertical) and the vertical "what if" explainers.
  trendVideos: {
    slug: "trend-videos",
    heroFilm: bunny("bd6f1e25-210a-4897-b5dd-556a9c6fa2c7"),
    wideFrame: 4 / 3,
    wide: [
      { id: "bd6f1e25-210a-4897-b5dd-556a9c6fa2c7", title: "Neanderthals, part 1", ratio: 4 / 3 },
      { id: "21784a1c-e1d7-4461-870f-9d989ae88ce3", title: "Neanderthals, part 2", ratio: 4 / 3 },
      { id: "129a02ef-353f-4fa8-ac16-076638e2c3fb", title: "Neanderthals, part 3", ratio: 4 / 3 },
      { id: "499fe917-3906-435a-bf83-9da6c113a288", title: "Mummies, part 1" },
      { id: "968e496c-e787-428c-899e-c5c92851144a", title: "Mummies, part 2", ratio: 4 / 3 },
      { id: "0afd8f2e-fb71-4bf5-90cb-5c0201e02ada", title: "Mummies, part 3", ratio: 1 },
      { id: "6a6f2b34-2f5c-48f4-8d95-954abc96598c", title: "Mummies, part 4", ratio: 4 / 3 },
      { id: "6222b33d-f0bc-4248-a05c-4805e854e516", title: "Battles", player: "tall" },
    ],
    tall: [
      { id: "cb3fae55-8f37-4f54-8e32-844241253f17", title: "What if a black hole appeared" },
      { id: "3edb47a2-054a-4ea9-8842-1bce07fae6de", title: "The war of the ants" },
      { id: "4f140914-a027-47bc-a224-bdf99758ed03", title: "What if the Sun exploded" },
      { id: "2aa557f8-b660-4617-a589-d01367b4a419", title: "1,000 years without humans" },
    ],
    cases: [],
  },
  // Short dramas and short films (the owner, 29-12-2026): stories made from a client's script. The first film is
  // "The Emperor Is Dead".
  shortDramas: {
    slug: "ai-short-dramas",
    heroFilm: bunny("68464f77-6247-4386-87f3-7d3c6b00dcde"),
    wide: [{ id: "68464f77-6247-4386-87f3-7d3c6b00dcde", title: "The Emperor Is Dead" }],
    tall: [],
    cases: [],
  },
  // Book trailers (the owner, 29-12-2026): a trailer made from an author's book. The first two are the team's own
  // work: "The Red Glow" (2:20, from a novelette) and "P.I.A. Paranormal Investigative Agency" (1:32). Both 16:9, in English.
  bookTrailers: {
    slug: "book-trailers",
    heroFilm: bunny("fc841a70-317f-44a7-8dd0-3317049bd684"),
    wide: [
      { id: "fc841a70-317f-44a7-8dd0-3317049bd684", title: "The Red Glow" },
      { id: "6f12b465-efd9-4002-8378-fa205eb3e6c9", title: "P.I.A. Paranormal Investigative Agency" },
    ],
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
  const frame = orientation === "wide" ? VIDEO_TYPES[key].wideFrame : undefined;
  return { id: `film-${film.id}`, categories: [key], orientation, film: bunny(film.id), frame, ratio: film.ratio };
}
