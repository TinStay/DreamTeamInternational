import type { PortfolioRow } from "@/lib/portfolio-videos";

/**
 * The portfolio as the client set it on 06-11-2026: films on Bunny Stream only, the YouTube clips gone. It seeds the table
 * the admin dashboard edits (`supabase/portfolio.sql`, keep the two in step until that has run) and stands in whenever the
 * table cannot be read.
 *
 * Order (the owner, 29-12-2026): the most recent work leads - LUXPAD, the mummies, the Neanderthals, the battle, GL.iNet,
 * Valtcan's Titanium Wok and the other new films - then the earlier list as it stood. Every film shown on a video page is
 * here, under that page's category too (a film's first category names it under All).
 */
export const PORTFOLIO_SEED: PortfolioRow[] = [
  // The most recent work.
  { source: "bunny", video_id: "32bb5984-0c9e-4eed-9d9c-9fb83cb69347", categories: ["realEstate", "tvAds"], orientation: "wide" }, // LUXPAD (16-12-2026, from the DreamTeam site)
  { source: "bunny", video_id: "d10900c8-46a7-4681-848a-768389b0b2ab", categories: ["realEstate"], orientation: "wide" }, // NOVA, "Opening Day", our own real estate film (29-12-2026)
  { source: "bunny", video_id: "68464f77-6247-4386-87f3-7d3c6b00dcde", categories: ["shortDramas"], orientation: "wide" }, // "The Emperor Is Dead", a five-minute fantasy film (29-12-2026)
  { source: "bunny", video_id: "fc841a70-317f-44a7-8dd0-3317049bd684", categories: ["bookTrailers"], orientation: "wide" }, // "The Red Glow", a book trailer (29-12-2026)
  { source: "bunny", video_id: "6f12b465-efd9-4002-8378-fa205eb3e6c9", categories: ["bookTrailers"], orientation: "wide" }, // "Paranormal Investigative Agency" (PIA), a book trailer (29-12-2026)
  { source: "bunny", video_id: "f85ef168-a6b4-4d75-89d6-4a4c2d0b94ca", categories: ["motionGraphics"], orientation: "wide" }, // Keplerbay in 30 seconds, our own motion graphics film (29-12-2026; also on About)
  { source: "bunny", video_id: "499fe917-3906-435a-bf83-9da6c113a288", categories: ["trendVideos", "socialAds"], orientation: "wide" }, // Mummies, part 1
  { source: "bunny", video_id: "31b98802-fb3d-4698-8636-cda3f88ef769", categories: ["productVideos", "socialAds"], orientation: "tall" }, // GL.iNet, Mudi V2 (16-12-2026, from the DreamTeam site)
  { source: "bunny", video_id: "bd6f1e25-210a-4897-b5dd-556a9c6fa2c7", categories: ["trendVideos"], orientation: "wide" }, // Neanderthals, part 1
  { source: "bunny", video_id: "6222b33d-f0bc-4248-a05c-4805e854e516", categories: ["trendVideos", "socialAds"], orientation: "wide" }, // Battles (a wide picture in a vertical file)
  { source: "bunny", video_id: "5b06ab4b-b780-4e11-96fe-571b71dfa9aa", categories: ["tvAds", "productVideos"], orientation: "wide" }, // Titanium Wok (Valtcan)
  { source: "bunny", video_id: "52db242a-8417-4872-a729-31baa6af40bb", categories: ["productVideos", "socialAds"], orientation: "tall" }, // SneedSpeed (16-12-2026, from the DreamTeam site)
  { source: "bunny", video_id: "af6d6a1e-7792-4772-bbe5-06d67ff729de", categories: ["tvAds"], orientation: "wide" }, // Before Sunset, our own car film (29-12-2026)
  { source: "bunny", video_id: "c6ca41d8-a9a0-4382-8d4e-0d572dc75d7d", categories: ["realEstate"], orientation: "wide" }, // LUXPAD, the second film (28-12-2026)
  { source: "bunny", video_id: "968e496c-e787-428c-899e-c5c92851144a", categories: ["trendVideos"], orientation: "wide" }, // Mummies, part 2
  { source: "bunny", video_id: "f7e5360f-120b-4d39-b2bb-90cac2894081", categories: ["productVideos", "socialAds"], orientation: "tall" }, // Shine Mafia (16-12-2026, from the DreamTeam site)
  { source: "bunny", video_id: "21784a1c-e1d7-4461-870f-9d989ae88ce3", categories: ["trendVideos"], orientation: "wide" }, // Neanderthals, part 2
  { source: "bunny", video_id: "cb3fae55-8f37-4f54-8e32-844241253f17", categories: ["trendVideos", "explainerVideos"], orientation: "tall" }, // What if a black hole appeared
  { source: "bunny", video_id: "c5badecd-b067-4b81-bb07-b4bcdcd54713", categories: ["productVideos", "tvAds"], orientation: "wide" }, // Saffier Juweliers (16-12-2026, from the DreamTeam site)
  { source: "bunny", video_id: "398c1693-14dd-45e3-8202-13875d8ce155", categories: ["realEstate"], orientation: "wide" }, // ERIA (the cut without the Bulgarian voiceover or the logo, 28-12-2026)
  { source: "bunny", video_id: "0afd8f2e-fb71-4bf5-90cb-5c0201e02ada", categories: ["trendVideos"], orientation: "wide" }, // Mummies, part 3
  { source: "bunny", video_id: "129a02ef-353f-4fa8-ac16-076638e2c3fb", categories: ["trendVideos"], orientation: "wide" }, // Neanderthals, part 3
  { source: "bunny", video_id: "3edb47a2-054a-4ea9-8842-1bce07fae6de", categories: ["trendVideos", "explainerVideos"], orientation: "tall" }, // The war of the ants
  { source: "bunny", video_id: "6a6f2b34-2f5c-48f4-8d95-954abc96598c", categories: ["trendVideos"], orientation: "wide" }, // Mummies, part 4
  { source: "bunny", video_id: "be8c5092-43f1-4dec-ad10-377cbdba3290", categories: ["brandMascots"], orientation: "wide" }, // Nexal, the panda mascot (on the brand mascots page since 28-12-2026)
  { source: "bunny", video_id: "4f140914-a027-47bc-a224-bdf99758ed03", categories: ["trendVideos", "explainerVideos"], orientation: "tall" }, // What if the Sun exploded
  { source: "bunny", video_id: "2aa557f8-b660-4617-a589-d01367b4a419", categories: ["trendVideos", "explainerVideos"], orientation: "tall" }, // 1,000 years without humans
  // The earlier list.
  { source: "bunny", video_id: "c544d68d-3579-4266-b9c7-dee9892b58f4", categories: ["socialAds"], orientation: "tall" }, // PointRN
  { source: "bunny", video_id: "12f1759a-23f3-4d1a-8723-66639b9d348f", categories: ["explainerVideos"], orientation: "wide" }, // IceHeart short
  { source: "bunny", video_id: "af9a43e0-c967-4f93-abc2-df82ca2f494b", categories: ["explainerVideos"], orientation: "wide" }, // IceHeart
  { source: "bunny", video_id: "ca79ed29-dfe0-4594-aa66-769d9701a410", categories: ["tvAds"], orientation: "wide" }, // BuyBest
  { source: "bunny", video_id: "c854ab2f-f388-481c-83d0-5aa73ddfbe67", categories: ["socialAds"], orientation: "wide" }, // Hanstaiger
  { source: "bunny", video_id: "b7bd4d28-a15f-46cc-a82e-800d9d4e3ee9", categories: ["tvAds"], orientation: "wide" }, // Senko
  { source: "bunny", video_id: "bc578b5f-b090-4c3a-bd18-1c1843d43f30", categories: ["tvAds"], orientation: "wide" }, // PS Propulsion
  { source: "bunny", video_id: "3fe879b1-3a7e-4adb-851d-7e6a04da71f9", categories: ["corporate"], orientation: "wide" }, // Version 4
  { source: "bunny", video_id: "c05cd30b-c3a2-4104-a9fd-70856df18c7c", categories: ["socialAds"], orientation: "tall" }, // Raibranch
  { source: "bunny", video_id: "0adbb91f-8ed4-4f26-a6e3-46efbe51fad2", categories: ["socialAds", "ugcAds"], orientation: "tall" }, // Together Local
  { source: "bunny", video_id: "62fdb93f-b714-4a4f-ba64-71b6da6e56a8", categories: ["tvAds"], orientation: "wide" }, // Streetlight Tacos
  { source: "bunny", video_id: "1dd9d4d5-4459-48d5-9891-207b3bb9da5c", categories: ["productVideos", "launchVideos", "tvAds"], orientation: "wide" }, // iSupport
  { source: "bunny", video_id: "973736cf-0b6c-417e-b0fe-45c5e2dfa14b", categories: ["explainerVideos"], orientation: "wide" }, // MindGuard UI/UX
  { source: "bunny", video_id: "067fb3bd-0528-4972-bfba-5e0007f2e7c3", categories: ["corporate"], orientation: "wide" }, // MindGuard, President of Switzerland
  { source: "bunny", video_id: "dbb13635-0fda-4d13-8ff6-1a832cbc54af", categories: ["corporate"], orientation: "wide" }, // MindGuard, Klaus Schwab
  { source: "bunny", video_id: "bfcc7c3b-7b93-4a42-8ee2-5a19e5010d8c", categories: ["socialAds"], orientation: "wide" }, // Package film: social media
  { source: "bunny", video_id: "6f440f38-5b5b-4fd6-8b41-d56688a30ab4", categories: ["corporate"], orientation: "wide" }, // Package film: corporate
  { source: "bunny", video_id: "360b7a78-a7f5-4acf-808f-93f560eca261", categories: ["tvAds"], orientation: "wide" }, // Package film: TV ads
  { source: "bunny", video_id: "b633c834-4cd0-4d14-8207-8fe5a61e3e8a", categories: ["brandMascots"], orientation: "wide" }, // Package film: brand mascot
  { source: "bunny", video_id: "f7556ae8-ed63-43d5-b11a-4de81b3382f8", categories: ["launchVideos"], orientation: "wide" }, // Package film: launch
  { source: "bunny", video_id: "03a3e5bb-fc72-4dfc-889c-fd1d7756a391", categories: ["ugcAds"], orientation: "wide" }, // Package film: UGC
  { source: "bunny", video_id: "e1561aba-3712-4fbe-a709-f6e3e7adb65b", categories: ["musicVideos"], orientation: "wide" }, // Package film: music
];
