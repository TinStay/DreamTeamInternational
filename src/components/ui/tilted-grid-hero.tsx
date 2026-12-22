"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ── the curved row ──────────────────────────────────────────────
 * "Tilted Grid" turned on its side, with the tilt drawn as a curve: one row of cards round the inside of a cylinder.
 * The centre faces you flat, the ends bend toward you so each end card curves along its length, and the ends fade into
 * the page. A CSS box can't bend, so every card is cut into SLICES vertical strips, each a flat facet of the cylinder
 * showing its share of the card. Every strip is placed on the cylinder itself (its card's angle plus its own), in a flat
 * stacking context: the strips paint in order, each over its neighbour's spare pixel. (They used to sit in a preserve-3d
 * card that turned as one; overlapping facets cross each other in 3D there, and the browser cut and re-joined them along
 * those crossings - a source of hairlines.)
 *
 * **Nothing may be layered inside a strip.** Each strip is one `<canvas>` and the picture, the film and the shade under
 * the title are all painted into it; the title and the corner mark are whole pieces, each on its own facet above the
 * strips. A picture, a film and a caption stacked per strip were separate layers in the browser, each softened at the
 * strip's edges, and what lay under showed through at every join: thin lines down the card (the owner, 22-12-2026).
 *
 * Adapted from the original (a CSS-only loop) so people can drive it: the row's position is one number - how far it
 * has turned, in degrees - that drifts on its own (`speed`), follows a mouse or finger drag 1:1 with a fling that eases
 * out, and takes horizontal wheel / trackpad scrolling (vertical wheel and vertical swipes stay the page's). Each frame
 * writes one transform per strip of the cards in view (no layout, no React render); a card picks up its next item
 * as it wraps round out of sight, in either direction. The loop runs only while the row is on screen and has something
 * to do (drift, a drag, a fling coming to rest), and reduced motion turns the drift off - the row still drags.
 * A click on a card (not the end of a drag) calls `onSelect` with the item's index.
 * ─────────────────────────────────────────────────────────────── */

// Strips per card: each a few degrees of arc - too little to read as a facet.
const SLICES = 16;

/** Three pixels of the page's ground over each end of the row - see the mask. */
const EDGE_COVER = "pointer-events-none absolute inset-y-0 w-[3px] bg-[#08080a]";

// How far a strip reaches under its right-hand neighbour, in CSS pixels.
const OVERLAP = 1;

// Clear pixels over and under each strip's picture. The browser does not smooth a turned layer's own edge: the slanted top
// and bottom of a card came out as stair steps (the owner's recording, 22-12-2026). With the picture's edge inside the
// layer it is smoothed with the rest of it.
const PAD = 2;

// Camera distance from the screen, as a multiple of the cylinder's radius: just past the axis, so the ends come right
// up to the lens and swell.
const CAMERA = 1.6;

/** Cylinder radius, as a share of the row's width, that puts the frame's edge `bend` radians round the arc. */
function arc(bend: number) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

/**
 * Lays the loop on the cylinder (angles in degrees): `unit` is the arc one card-height spans, `pitch` one card plus its
 * gap, `limit` how far round a card's centre can go before the whole card is off-screen, `sweep` half the loop. The
 * loop reaches past `limit` (so a card only ever wraps out of sight) and is a whole number of cards.
 */
function measure(width: number, height: number, tile: number, aspect: number, gap: number, bend: number, maxWidth: number) {
  const h = Math.min((tile / 100) * height, ((maxWidth / 100) * width) / aspect);
  const radius = width * arc(bend);
  if (!(h > 0) || !(radius > 0)) return { columns: 2, sweep: 0, unit: 0, limit: 0, pitch: 0, radiusPx: 0 };
  const deg = (rad: number) => (rad * 180) / Math.PI;
  const unit = deg(h / radius);
  const pitch = (aspect + gap / 100) * unit;
  const limit = deg(bend) + (aspect * unit) / 2;
  const columns = Math.min(40, Math.max(3, Math.ceil((2 * limit) / pitch) + 1));
  const sweep = (columns * pitch) / 2;
  return { columns, sweep, unit, limit: Math.min(sweep, limit), pitch, radiusPx: radius };
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

export type TiltedGridItem = {
  /** The card's picture. */
  src: string;
  alt?: string;
  /** The writing on the card (a title, a line): one flat piece along its bottom left, over a dark shade. */
  caption?: React.ReactNode;
  /** A small mark in the card's top right corner. */
  mark?: React.ReactNode;
  /**
   * A film (an MP4) that plays over the picture while the card is on screen. A card is cut into strips to curve, so the
   * film plays in one hidden `<video>` per card and each strip draws its share of the frame onto a small canvas - one
   * decoder a card, not one a strip. Muted, looping; never under reduced motion.
   */
  video?: string;
};

export type TiltedGridHeroProps = {
  /** The cards, in order along the row; a short list simply repeats. */
  items: TiltedGridItem[];
  /** Seconds for the row to drift by one card. @default 5 */
  speed?: number;
  /** Card height, as a percentage of the row's height. @default 26 */
  tileHeight?: number;
  /** Card width divided by card height. @default 16 / 9 */
  aspectRatio?: number;
  /** Space between cards, as a percentage of a card's height. @default 6 */
  gap?: number;
  /** Vertical centre of the row, as a percentage of its height. @default 50 */
  axis?: number;
  /** How far the row has bent round by the frame's edge, in degrees (5-85). @default 80 */
  curve?: number;
  /** Width of the fade at each end, as a percentage of the row's width. @default 12 */
  fade?: number;
  /** A card is never wider than this share of the row (so a phone still shows its neighbours). @default 55 */
  maxWidth?: number;
  /** Rounding of a card's ends, in pixels. @default 16 */
  radius?: number;
  /** A click on a card (not the end of a drag). */
  onSelect?: (index: number) => void;
  /** Content rendered above the row. */
  children?: React.ReactNode;
  className?: string;
};

export function TiltedGridHero({
  items,
  speed = 5,
  tileHeight = 26,
  aspectRatio = 16 / 9,
  gap = 6,
  axis = 50,
  curve = 80,
  fade = 12,
  maxWidth = 55,
  radius: cornerRadius = 16,
  onSelect,
  children,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<"div">, "onSelect"> & TiltedGridHeroProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const tiles = React.useRef<(HTMLDivElement | null)[]>([]);
  const videos = React.useRef<(HTMLVideoElement | null)[]>([]);
  const canvases = React.useRef<(HTMLCanvasElement | null)[][]>([]);
  /** A card's size in CSS pixels (from the row's size), for the canvases' backing size. */
  const tileSize = React.useRef({ w: 0, h: 0 });
  /** Whether films may play (not under reduced motion) - set by the loop's effect. */
  const filmsOn = React.useRef(false);
  const frameCount = React.useRef(0);
  /** One film frame, taken whole and then cut into strips (shared by every card). */
  const frameBuffer = React.useRef<HTMLCanvasElement | null>(null);
  /** What each card's strips show now: its picture, its film or the empty ground (undefined: paint it again). */
  const painted = React.useRef<(string | undefined)[]>([]);
  const pictures = React.useRef(new Map<string, HTMLImageElement>());
  const bend = (Math.min(85, Math.max(5, curve)) * Math.PI) / 180;

  /** Each strip's canvas holds its share of a card, at up to 1.5x the screen's pixels. */
  const sizeCanvas = React.useCallback((c: HTMLCanvasElement | null, t: number) => {
    if (!c || !tileSize.current.w) return;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    // A strip is its share of the card plus the pixels it overlaps its neighbour by.
    const w = Math.max(1, Math.round((tileSize.current.w / SLICES + OVERLAP) * dpr));
    const h = Math.max(1, Math.round((tileSize.current.h + 2 * PAD) * dpr));
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
      // Resizing a canvas empties it: the card is painted again on the next frame.
      painted.current[t] = undefined;
    }
  }, []);
  const sizeCanvases = React.useCallback(() => canvases.current.forEach((row, t) => row?.forEach((c) => sizeCanvas(c, t))), [sizeCanvas]);

  /**
   * Paints a card: the picture or film frame (cover-fit; a plain dark ground without one), the shade under the title and
   * a hairline edge, all onto one buffer that is then cut into the strips. One buffer also means one frame: drawn straight
   * from the playing video, strip after strip, a card could show two different frames side by side - on a cut in the film,
   * a hard edge down the card (the owner's recording, 22-12-2026).
   */
  const paint = (t: number, source: HTMLVideoElement | HTMLImageElement | null) => {
    const row = canvases.current[t];
    const { w: cardW, h: cardH } = tileSize.current;
    if (!row || !cardW || !cardH) return false;
    const buffer = (frameBuffer.current ??= document.createElement("canvas"));
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const bw = Math.max(1, Math.round(cardW * dpr));
    const bh = Math.max(1, Math.round(cardH * dpr));
    const full = Math.max(1, Math.round((cardH + 2 * PAD) * dpr));
    if (buffer.width !== bw || buffer.height !== full) {
      buffer.width = bw;
      buffer.height = full;
    }
    const g = buffer.getContext("2d");
    if (!g) return false;
    g.clearRect(0, 0, bw, full);
    g.save();
    g.translate(0, PAD * dpr);
    // The card's round corners; all round it stays clear.
    g.beginPath();
    g.roundRect(0, 0, bw, bh, cornerRadius * dpr);
    g.clip();
    g.fillStyle = "#141518";
    g.fillRect(0, 0, bw, bh);
    if (source) {
      const nw = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
      const nh = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
      const wide = nw / nh > aspectRatio;
      const sw = wide ? nh * aspectRatio : nw;
      const sh = wide ? nh : nw / aspectRatio;
      g.drawImage(source, (nw - sw) / 2, (nh - sh) / 2, sw, sh, 0, 0, bw, bh);
    }
    const shade = g.createLinearGradient(0, bh, 0, bh * 0.4);
    shade.addColorStop(0, "rgba(0,0,0,0.88)");
    shade.addColorStop(0.45, "rgba(0,0,0,0.5)");
    shade.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = shade;
    g.fillRect(0, bh * 0.4, bw, bh * 0.6);
    g.strokeStyle = "rgba(255,255,255,0.12)";
    g.lineWidth = 2 * dpr; // half of it falls outside the card
    g.beginPath();
    g.roundRect(0, 0, bw, bh, cornerRadius * dpr);
    g.stroke();
    g.restore();
    const sharePx = bw / SLICES;
    for (let k = 0; k < SLICES; k++) {
      const c = row[k];
      const ctx = c?.getContext("2d");
      if (!c || !ctx) continue;
      // A strip takes exactly as much more of the picture as its box is wider than its share, so the spare pixels show
      // the same thing as the neighbour that covers them.
      const sw = k === SLICES - 1 ? sharePx : sharePx + OVERLAP * dpr;
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(buffer, k * sharePx, 0, sw, full, 0, 0, c.width, c.height);
    }
    return true;
  };

  // Null until measured: the row stays hidden until then, so a first paint at the wrong size never shows.
  const [layout, setLayout] = React.useState<ReturnType<typeof measure> | null>(null);
  // Which item each card shows - changes only as a card wraps round, out of sight.
  const [shown, setShown] = React.useState<number[]>([]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const h = Math.min((tileHeight / 100) * height, ((maxWidth / 100) * width) / aspectRatio);
      tileSize.current = { w: h * aspectRatio, h };
      sizeCanvases();
      const next = measure(width, height, tileHeight, aspectRatio, gap, bend, maxWidth);
      setLayout((prev) => (prev && prev.columns === next.columns && Math.abs(prev.pitch - next.pitch) < 1e-6 && Math.abs(prev.radiusPx - next.radiusPx) < 0.5 ? prev : next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [tileHeight, aspectRatio, gap, bend, maxWidth, sizeCanvases]);

  // ── the motion: one number, `turned` (degrees), drives every card ──
  const turned = React.useRef(0);
  const velocity = React.useRef(0); // degrees per ms, from a fling
  const drag = React.useRef<{ x: number; lastX: number; lastT: number; moved: number; active: boolean } | null>(null);
  const suppressClick = React.useRef(false);
  /** Starts the frame loop if it is idle (set by the loop's effect). */
  const wake = React.useRef<() => void>(() => {});
  const hover = React.useRef(false);
  const driftFactor = React.useRef(1);
  const shownRef = React.useRef<number[]>([]);
  const layoutRef = React.useRef(layout);
  const itemsRef = React.useRef(items);
  React.useEffect(() => {
    layoutRef.current = layout;
    itemsRef.current = items;
  });

  /** Puts every card where `turned` says, and hands a card its next item when it has wrapped. */
  const place = React.useCallback(() => {
    const l = layoutRef.current;
    const n = itemsRef.current.length;
    if (!l || !l.pitch || !n) return;
    const L = l.columns * l.pitch;
    const r = `${+(100 * arc(bend)).toFixed(3)}cqw`;
    let changed = false;
    const next = shownRef.current.slice(0, l.columns);
    for (let t = 0; t < l.columns; t++) {
      const raw = t * l.pitch + turned.current;
      const x = mod(raw, L);
      const angle = -l.sweep + x;
      const el = tiles.current[t];
      const visible = Math.abs(angle) <= l.limit;
      if (el) {
        el.style.visibility = visible ? "visible" : "hidden";
        if (visible) {
          // Every facet - a strip, the title, the mark - says where on the card its middle is (`data-at`, card heights).
          for (const facet of el.querySelectorAll<HTMLElement>(":scope > [data-at]")) {
            const own = (aspectRatio / 2 - Number(facet.dataset.at)) * l.unit;
            facet.style.transform = `translateZ(${r}) rotateY(${(angle + own).toFixed(4)}deg) translateZ(-${r})`;
          }
        }
      }
      // The slot this card stands for on the endless strip; items run in order as cards come on.
      const slot = t - l.columns * Math.floor(raw / L);
      const index = mod(-slot, n);
      if (next[t] !== index) {
        next[t] = index;
        changed = true;
      }
      const item = itemsRef.current[index];
      const v = videos.current[t];
      // The card's own film (just after a card takes a new item, its video still holds the old one).
      const film = v && item.video && v.getAttribute("src") === item.video ? v : null;
      const plays = visible && filmsOn.current && film !== null;
      if (v && !plays && !v.paused) v.pause();
      if (plays && film.paused) void film.play().catch(() => {});
      if (!visible) continue;
      if (plays && film.readyState >= 2 && film.videoWidth) {
        // Every other frame is plenty for a film behind a moving card.
        if (frameCount.current % 2 === 0 || painted.current[t] !== `film:${item.src}`) {
          if (paint(t, film)) painted.current[t] = `film:${item.src}`;
        }
      } else if (painted.current[t] !== `film:${item.src}`) {
        const picture = pictures.current.get(item.src);
        const ready = picture?.complete && picture.naturalWidth > 0 ? picture : null;
        const what = `${ready ? "picture" : "empty"}:${item.src}`;
        if (painted.current[t] !== what && paint(t, ready)) painted.current[t] = what;
      }
    }
    frameCount.current += 1;
    if (changed) {
      shownRef.current = next;
      setShown(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- paint reads refs and the props below.
  }, [bend, aspectRatio, cornerRadius]);

  React.useLayoutEffect(() => {
    place();
  }, [layout, items.length, place]);

  // Fetch every picture up front; a card on screen is painted with it as soon as it is here.
  React.useEffect(() => {
    for (const { src } of items) {
      if (pictures.current.has(src)) continue;
      const img = new Image();
      // The posters' pull zone only answers requests that name the site.
      img.referrerPolicy = "origin";
      img.onload = () => place();
      img.src = src;
      pictures.current.set(src, img);
    }
  }, [items, place]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const films = videos.current;
    let onScreen = true;
    let raf = 0;
    let last = 0;

    filmsOn.current = !reduce.matches;
    const busy = () => !reduce.matches || drag.current?.active || Math.abs(velocity.current) > 1e-4;
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const l = layoutRef.current;
      if (l && l.pitch && !drag.current?.active) {
        // The drift slows to a crawl under the pointer, so a card can be read and clicked.
        driftFactor.current += ((hover.current ? 0.15 : 1) - driftFactor.current) * Math.min(1, dt / 250);
        const drift = reduce.matches ? 0 : (l.pitch / (speed * 1000)) * driftFactor.current;
        turned.current += (drift + velocity.current) * dt;
        velocity.current *= Math.exp(-dt / 420);
        if (Math.abs(velocity.current) < 1e-4) velocity.current = 0;
      }
      place();
      schedule();
    };
    const schedule = () => {
      if (!raf && onScreen && !document.hidden && busy()) {
        raf = requestAnimationFrame(frame);
      } else if (!raf) {
        last = 0;
      }
    };
    wake.current = schedule;

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      // Off screen: nothing plays under the rest of the page.
      if (!onScreen) films.forEach((v) => v?.pause());
      schedule();
    });
    io.observe(el);
    const onVisible = () => {
      filmsOn.current = !reduce.matches;
      if (!filmsOn.current || document.hidden) films.forEach((v) => v?.pause());
      schedule();
    };
    document.addEventListener("visibilitychange", onVisible);
    reduce.addEventListener("change", onVisible);

    // Horizontal wheel / trackpad turns the row; a vertical wheel is the page's (shift turns a vertical wheel sideways).
    const onWheel = (e: WheelEvent) => {
      const l = layoutRef.current;
      if (!l || !l.radiusPx) return;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!sideways) return;
      e.preventDefault();
      turned.current += (sideways / l.radiusPx) * (180 / Math.PI);
      schedule();
    };
    el.addEventListener("wheel", onWheel, { passive: false });

    schedule();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      films.forEach((v) => v?.pause());
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisible);
      reduce.removeEventListener("change", onVisible);
      el.removeEventListener("wheel", onWheel);
      wake.current = () => {};
    };
  }, [place, speed]);

  // Drag: the row follows the pointer 1:1 (degrees per pixel at the centre), then flings on.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { x: e.clientX, lastX: e.clientX, lastT: e.timeStamp, moved: 0, active: false };
    velocity.current = 0;
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      const l = layoutRef.current;
      if (!d || !l || !l.radiusPx) return;
      const dx = ev.clientX - d.lastX;
      d.moved = Math.max(d.moved, Math.abs(ev.clientX - d.x));
      if (!d.active && d.moved > 6) d.active = true;
      if (!d.active) return;
      const deg = (-dx / l.radiusPx) * (180 / Math.PI);
      turned.current += deg;
      const dt = Math.max(1, ev.timeStamp - d.lastT);
      velocity.current = velocity.current * 0.6 + (deg / dt) * 0.4;
      d.lastX = ev.clientX;
      d.lastT = ev.timeStamp;
      wake.current();
    };
    const up = (ev: PointerEvent) => {
      const d = drag.current;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (d?.active) {
        suppressClick.current = true;
        // A pause before letting go is no fling.
        if (ev.timeStamp - d.lastT > 80) velocity.current = 0;
      }
      drag.current = d ? { ...d, active: false } : null;
      wake.current();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const columns = layout?.columns ?? 0;
  const share = aspectRatio / SLICES;
  const r = 100 * arc(bend);
  // Every length is a multiple of the card's height, which follows the row's height until `maxWidth` caps it.
  const u = (k: number) => `calc(${+k.toFixed(4)} * min(${tileHeight}cqh, ${+(maxWidth / aspectRatio).toFixed(4)}cqw))`;
  // The ends fade out. The browser leaves a one-pixel column at the masked box's own edge unmasked, and widening the box or
  // clipping it only moves that column: `EDGE_COVER` lies over it (the owner's recording, 22-12-2026 - a bright line
  // flickering at the screen's edge as the row turned).
  const mask = `linear-gradient(90deg,transparent,#000 ${fade}%,#000 ${100 - fade}%,transparent)`;
  /** A facet's place: `at` is its middle and `width` its width, in card heights. */
  const facet = (at: number, width: number): React.CSSProperties => ({
    left: `calc(50% - ${u(width / 2)})`,
    top: `calc(${axis}% - ${u(0.5)})`,
    width: u(width),
    height: u(1),
  });
  const captionWidth = aspectRatio * 0.8;
  const markWidth = aspectRatio * 0.16;

  return (
    <div ref={ref} role="group" className={cn("relative overflow-hidden", className)} {...props} style={{ containerType: "size", ...style }}>
      <div
        aria-hidden
        onPointerDown={onPointerDown}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            hover.current = true;
            wake.current();
          }
        }}
        onPointerLeave={() => {
          hover.current = false;
          wake.current();
        }}
        onClickCapture={(e) => {
          // The end of a drag is not a click on the card under it.
          if (suppressClick.current) {
            suppressClick.current = false;
            e.stopPropagation();
            e.preventDefault();
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        className={cn("absolute inset-0 touch-pan-y select-none transition-opacity duration-500", onSelect ? "cursor-grab active:cursor-grabbing" : "cursor-grab")}
        style={{
          opacity: layout ? 1 : 0,
          maskImage: mask,
          WebkitMaskImage: mask,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
        }}
      >
        {Array.from({ length: columns }, (_, t) => {
          const index = shown[t] ?? 0;
          const item = items[index % Math.max(items.length, 1)];
          return (
            <div
              key={t}
              ref={(node) => {
                tiles.current[t] = node;
              }}
              onClick={onSelect && item ? () => onSelect(index % items.length) : undefined}
              // The card is only a frame for its strips, the size of the row: the strips take the pointer.
              className={cn("group/tile pointer-events-none absolute inset-0", onSelect && "cursor-pointer")}
              style={{
                perspective: `${+(r * CAMERA).toFixed(3)}cqw`,
                perspectiveOrigin: `50% ${axis}%`,
                visibility: "hidden",
              }}
            >
              {item?.video ? (
                <video
                  ref={(node) => {
                    videos.current[t] = node;
                  }}
                  src={item.video}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-hidden
                  className="pointer-events-none absolute size-px opacity-0"
                />
              ) : null}
              {Array.from({ length: SLICES }, (_, k) => (
                <canvas
                  key={k}
                  ref={(node) => {
                    (canvases.current[t] ??= [])[k] = node;
                    sizeCanvas(node, t);
                  }}
                  data-at={(k + 0.5) * share}
                  className="pointer-events-auto absolute will-change-transform"
                  style={{
                    ...facet((k + 0.5) * share, share),
                    // Wider than its share, so it reaches under its neighbour and no gap opens between them.
                    width: k === SLICES - 1 ? u(share) : `calc(${u(share)} + ${OVERLAP}px)`,
                    top: `calc(${axis}% - ${u(0.5)} - ${PAD}px)`,
                    height: `calc(${u(1)} + ${2 * PAD}px)`,
                    // Turned about the middle of its share, not of its box: the spare pixels must not move it.
                    transformOrigin: `${u(share / 2)} 50%`,
                  }}
                />
              ))}
              {item?.caption ? (
                <div data-at={captionWidth / 2} className="absolute flex flex-col justify-end will-change-transform" style={{ ...facet(captionWidth / 2, captionWidth), padding: u(0.07) }}>
                  {item.caption}
                </div>
              ) : null}
              {item?.mark ? (
                <div data-at={aspectRatio - markWidth / 2} className="absolute flex items-start justify-end will-change-transform" style={{ ...facet(aspectRatio - markWidth / 2, markWidth), padding: u(0.055) }}>
                  {item.mark}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <span aria-hidden className={cn(EDGE_COVER, "left-0")} />
      <span aria-hidden className={cn(EDGE_COVER, "right-0")} />
      {children}
    </div>
  );
}

export default TiltedGridHero;
