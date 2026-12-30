"use client";

import { useEffect, useRef, useState } from "react";
import { bunnyBoxFraming, bunnyMp4Url, type BunnyVideo } from "@/lib/bunny-stream";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";

/**
 * A film over its still picture (a package card, the hero of a video type page): muted, looping, cover-fit. It is fetched and played only while the
 * frame is mostly on screen (so one or two run at a time) and paused as soon as it leaves; it fades in once it is really
 * playing, so until then (and if the clip is not ready, or under reduced motion) the picture shows. A phone gets the
 * smaller 480p rendition. A clip without that size (the music film has no 720p file) steps down to the next one.
 * `fit="contain"` shows the whole picture in its own shape, the frame's ground above and below it (the home page's
 * trend films inside their app screens).
 */
const HEIGHTS = [720, 480, 360] as const;

export function AmbientFilm({ clip, fit = "cover" }: { clip: BunnyVideo; fit?: "cover" | "contain" }) {
  const ref = useRef<HTMLVideoElement>(null);
  const onScreen = useRef(false);
  const phone = useMediaQuery(PHONE_QUERY);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  // How many sizes down from the first choice the missing files have pushed this clip.
  const [step, setStep] = useState(0);
  const first = phone ? 1 : 0;
  const height = HEIGHTS[Math.min(first + step, HEIGHTS.length - 1)];
  // A film with black bars in its file fills the frame enlarged, and plays only its stretches without captions.
  const framing = fit === "cover" ? bunnyBoxFraming(clip) : undefined;
  // `#t=` starts the film inside its stretches, so the opening never shows.
  const url = bunnyMp4Url(clip, height) + (framing ? `#t=${framing.start}` : "");

  useEffect(() => {
    const video = ref.current;
    const frame = video?.parentElement;
    if (!video || !frame) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        // Mostly on screen: 60% of the frame shows, or the frame fills 60% of the window. The second is for a frame
        // taller than the window (the trend page's hero on a phone, 963px on an 812px screen): 60% of it never
        // shows at the top of the page, and its film stood still until the visitor scrolled.
        const windowHeight = entry.rootBounds?.height ?? window.innerHeight;
        const mostly = entry.intersectionRatio >= 0.6 || entry.intersectionRect.height >= windowHeight * 0.6;
        onScreen.current = entry.isIntersecting && mostly && !reduceMotion;
        if (onScreen.current) {
          setSrc(url);
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] }
    );
    io.observe(frame);
    // The browser pauses a video on a hidden page: pick it up again when the page comes back.
    const onVisible = () => {
      if (document.visibilityState === "visible" && onScreen.current) void video.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [url]);

  // Keep such a film inside its stretches: from the end of one to the start of the next, and from the last to the first.
  useEffect(() => {
    const video = ref.current;
    const cuts = framing?.cuts;
    if (!video || !cuts || !src) return;
    const keep = () => {
      const time = video.currentTime;
      const index = cuts.findIndex(([, end]) => time < end);
      if (index === -1) video.currentTime = cuts[0][0];
      else if (time < cuts[index][0] - 0.05) video.currentTime = cuts[index][0];
    };
    // Checked on every frame shown where the browser can tell us, and on the player's own clock as well: a page in the
    // background gets no frame calls, and the film must not run on into a caption there either.
    video.addEventListener("timeupdate", keep);
    let handle = 0;
    const byFrame = "requestVideoFrameCallback" in video;
    if (byFrame) {
      const tick = () => {
        keep();
        handle = video.requestVideoFrameCallback(tick);
      };
      handle = video.requestVideoFrameCallback(tick);
    }
    return () => {
      video.removeEventListener("timeupdate", keep);
      if (byFrame) video.cancelVideoFrameCallback(handle);
    };
  }, [framing, src]);

  // The film was just attached (the frame came on screen): start it - `play()` is what makes a `preload="none"` video load.
  useEffect(() => {
    if (src && onScreen.current) void ref.current?.play().catch(() => {});
  }, [src]);

  return (
    <video
      ref={ref}
      src={src ?? undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      onLoadedData={(event) => {
        if (onScreen.current) void event.currentTarget.play().catch(() => {});
      }}
      onPlaying={() => setPlaying(true)}
      onError={() => {
        // No file of this size: try the next smaller one (it loads through the effect above).
        if (first + step < HEIGHTS.length - 1) {
          setSrc(null);
          setStep((current) => current + 1);
        }
      }}
      style={framing ? { transform: `scale(${framing.zoom})` } : undefined}
      className={`absolute inset-0 size-full ${
        fit === "contain" ? "object-contain" : "object-cover group-hover:scale-105"
      } transition-[opacity,transform] duration-700 ease-out ${
        playing ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
