/**
 * Bunny Stream (mediadelivery.net) hosted clips. A share link looks like
 * `https://player.mediadelivery.net/play/<library>/<video-guid>`; the embed
 * player lives at `iframe.mediadelivery.net/embed/<library>/<video-guid>`.
 */
export type BunnyVideo = { library: string; id: string };

/** A clip's own library on the share link (`/play/750681/…`) - the site's one library. */
export const BUNNY_LIBRARY = "750681";
/** A clip in the site's library. */
export const bunny = (id: string): BunnyVideo => ({ library: BUNNY_LIBRARY, id });
/**
 * The library's pull zone - the poster frame of a clip lives at `<zone>/<guid>/thumbnail.jpg`. The zone only
 * serves requests with the site (or localhost) as referrer, so posters are plain `<img>`s (never through the
 * image optimizer, which fetches with no referrer) sent with the origin as referrer.
 */
const BUNNY_PULL_ZONE = "https://vz-49fa6283-9c1.b-cdn.net";
/**
 * A film's still from the site's own files in place of Bunny's: NOVA's file has black bars above and below its picture
 * and Bunny's still is a frame with a caption, so its tiles show a clean frame of the building, cut to 16:9.
 */
const OWN_POSTERS: Record<string, string> = {
  "d10900c8-46a7-4681-848a-768389b0b2ab": "/packages/realEstate.webp",
};
export function bunnyThumbnailUrl({ id }: BunnyVideo) {
  return OWN_POSTERS[id] ?? `${BUNNY_PULL_ZONE}/${id}/thumbnail.jpg`;
}
/**
 * How a film whose picture is wider than its 16:9 file (black bars burnt in above and below it) plays in a frame it has
 * to fill - a home page box. `zoom` enlarges it until the bars fall outside the frame; that cuts the picture's sides by
 * the same amount, so `cuts` are the stretches of the film (seconds, in order) with no caption near the cut sides, and
 * the box plays those in a loop and nothing else. A tile or a player that shows the whole film leaves it alone.
 *
 * NOVA "Opening Day" is a 2.39:1 picture (rows 138 to 941 of 1080, so 1080 / 804). Its captions run the picture's whole
 * width, so the box plays the end of the film: the party, the building at dusk, the fireworks and the NOVA logo, without
 * "Sales begin" between them. (Lifting the film to show the whole picture over a black band was tried first: the owner
 * read the band as a bug, 29-12-2026.)
 */
/** `start`: where the film opens when the box first shows it (a second inside one of the `cuts`). */
export type BoxFraming = { zoom: number; start: number; cuts: readonly (readonly [number, number])[] };
const BOX_FRAMING: Record<string, BoxFraming> = {
  "d10900c8-46a7-4681-848a-768389b0b2ab": {
    zoom: 1.37, // a little past 1080 / 804, so the soft edge of the bars is outside the frame too
    start: 42.5, // the building at dusk
    cuts: [
      [34.1, 38.6], // ends well before "Sales begin" (39.0): the player's clock ticks only four times a second
      [41.5, 47.3],
    ],
  },
};
export function bunnyBoxFraming({ id }: BunnyVideo): BoxFraming | undefined {
  return BOX_FRAMING[id];
}
/**
 * A clip's MP4 rendition (the library's MP4 fallback: `<zone>/<guid>/play_<height>p.mp4`, 360 / 480 / 720 /
 * 1080) for a native `<video>` - a cover-fit background of any shape, or a film that plays only on hover, which an
 * embed cannot do. Referer-gated like the poster: a `<video>` sends the page's origin, so it plays on the site
 * and on localhost (a bare fetch gets a 403).
 */
export function bunnyMp4Url({ id }: BunnyVideo, height: 360 | 480 | 720 | 1080 = 720) {
  return `${BUNNY_PULL_ZONE}/${id}/play_${height}p.mp4`;
}

/** The home hero's background film (share link `player.mediadelivery.net/play/750681/d856fe05-…`). */
export const HERO_VIDEO: BunnyVideo = { library: "750681", id: "d856fe05-54ae-4955-9043-c4eebc9208a4" };

/** The regular player (controls; no autoplay unless asked - a lightbox opens playing) for a film frame. */
export function bunnyPlayerEmbedSrc({ library, id }: BunnyVideo, { autoplay = false }: { autoplay?: boolean } = {}) {
  const params = new URLSearchParams({ autoplay: autoplay ? "true" : "false", preload: "true", responsive: "true" });
  return `https://iframe.mediadelivery.net/embed/${library}/${id}?${params.toString()}`;
}

/** Muted, looping, auto-playing background player with the in-player chrome hidden. */
export function bunnyBackgroundEmbedSrc({ library, id }: BunnyVideo) {
  const params = new URLSearchParams({
    autoplay: "true",
    loop: "true",
    muted: "true",
    preload: "true",
    responsive: "false",
    // Hides the play-bar overlays (Bunny "showHeatmap" etc. stay off by default).
    controls: "false",
  });
  return `https://iframe.mediadelivery.net/embed/${library}/${id}?${params.toString()}`;
}
