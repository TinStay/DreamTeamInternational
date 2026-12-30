import { bunny, type BunnyVideo } from "@/lib/bunny-stream";

/**
 * The film that plays inside a package card on the English home page (`components/packages-section.tsx`), by the
 * card's key. A card without an entry keeps its still picture (`public/packages/<key>.webp`). All are 16:9 clips on
 * Bunny Stream (library 750681); a clip that is not ready yet (Bunny still encoding it, no MP4 renditions) simply leaves
 * the picture showing.
 */
export const PACKAGE_FILMS: Partial<Record<string, BunnyVideo>> = {
  socialAds: bunny("bfcc7c3b-7b93-4a42-8ee2-5a19e5010d8c"),
  corporate: bunny("6f440f38-5b5b-4fd6-8b41-d56688a30ab4"),
  tvAds: bunny("360b7a78-a7f5-4acf-808f-93f560eca261"),
  productVideos: bunny("ca79ed29-dfe0-4594-aa66-769d9701a410"),
  motionGraphics: bunny("f85ef168-a6b4-4d75-89d6-4a4c2d0b94ca"), // Keplerbay in 30 seconds (29-12-2026)
  brandMascots: bunny("b633c834-4cd0-4d14-8207-8fe5a61e3e8a"),
  launchVideos: bunny("1dd9d4d5-4459-48d5-9891-207b3bb9da5c"), // the iSupport launch film (the owner, 29-12-2026)
  ugcAds: bunny("03a3e5bb-fc72-4dfc-889c-fd1d7756a391"),
  musicVideos: bunny("e1561aba-3712-4fbe-a709-f6e3e7adb65b"),
  trendVideos: bunny("bd6f1e25-210a-4897-b5dd-556a9c6fa2c7"),
  explainerVideos: bunny("12f1759a-23f3-4d1a-8723-66639b9d348f"),
  realEstate: bunny("d10900c8-46a7-4681-848a-768389b0b2ab"), // NOVA, "Opening Day" (29-12-2026)
  shortDramas: bunny("68464f77-6247-4386-87f3-7d3c6b00dcde"), // "The Emperor Is Dead" (29-12-2026)
  bookTrailers: bunny("fc841a70-317f-44a7-8dd0-3317049bd684"), // "The Red Glow" (29-12-2026)
};
