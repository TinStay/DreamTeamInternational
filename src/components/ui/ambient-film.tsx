"use client";

import { useEffect, useRef, useState } from "react";
import { bunnyMp4Url, type BunnyVideo } from "@/lib/bunny-stream";
import { PHONE_QUERY, useMediaQuery } from "@/lib/use-media-query";

/**
 * A film over its still picture (a package card, the hero of a video type page): muted, looping, cover-fit. It is fetched and played only while the
 * frame is mostly on screen (so one or two run at a time) and paused as soon as it leaves; it fades in once it is really
 * playing, so until then (and if the clip is not ready, or under reduced motion) the picture shows. A phone gets the
 * smaller 480p rendition.
 */
export function AmbientFilm({ clip }: { clip: BunnyVideo }) {
  const ref = useRef<HTMLVideoElement>(null);
  const onScreen = useRef(false);
  const phone = useMediaQuery(PHONE_QUERY);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const url = bunnyMp4Url(clip, phone ? 480 : 720);

  useEffect(() => {
    const video = ref.current;
    const frame = video?.parentElement;
    if (!video || !frame) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen.current = entry.isIntersecting && !reduceMotion;
        if (onScreen.current) {
          setSrc((current) => current ?? url);
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.6 }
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
      className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-105 ${
        playing ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
