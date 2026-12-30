"use client";

import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { AmbientFilm } from "@/components/ui/ambient-film";
import { TrendAppScreen, type TrendApp } from "@/components/trend-app-screen";
import { bunny, bunnyThumbnailUrl, type BunnyVideo } from "@/lib/bunny-stream";
import { useLanguage } from "@/lib/i18n/language-context";
import { videoTypePath } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * The three films of the section, in vertical 9:16 frames, each inside the screen of a short-video app drawn in code
 * (`TrendAppScreen`; the owner, 28-12-2026) - one film for each trend the section names. The first two are 4:3 and 16:9
 * and show whole, in their own shape, with the black of the screen above and below - as a wide video looks in these
 * apps; the what-if explainer is a true vertical film and fills its screen. `views` is the film's real view count on that app: none is known yet, so no counter shows (never invent one).
 */
const FILMS: { clip: BunnyVideo; app: TrendApp; views?: string }[] = [
  { clip: bunny("129a02ef-353f-4fa8-ac16-076638e2c3fb"), app: "reels" }, // Neanderthals, part 3
  { clip: bunny("499fe917-3906-435a-bf83-9da6c113a288"), app: "tiktok" }, // Mummies, part 1
  { clip: bunny("cb3fae55-8f37-4f54-8e32-844241253f17"), app: "shorts" }, // What if a black hole appeared (a true vertical film)
];

/**
 * "Hop on the trend" on the home page (the owner, 28-12-2026): a short word on the AI video trends the team has made and
 * tested - Neanderthals and mummies in modern life, "what if" explainers - beside three of the films, playing muted while
 * on screen. Everything leads to the trend videos page. Words in `t.trends`.
 */
export function TrendsSection({ className }: { className?: string }) {
  const { t, language } = useLanguage();
  const c = t.trends;
  const href = videoTypePath(language, "trendVideos");

  return (
    <section aria-labelledby="trends-title" className={cn("text-white", className)}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-14">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{c.eyebrow}</p>
          <h2 id="trends-title" className="mt-3 font-heading text-[clamp(30px,3.8vw,60px)] font-black uppercase leading-[0.95] tracking-[-0.01em] text-balance">
            {c.title1} <span className="text-section-accent">{c.title2}</span>
          </h2>
          <p className="mt-4 max-w-[58ch] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-white/70">{c.lead}</p>
          <ul className="mt-7 flex flex-col gap-5">
            {c.items.map((item, index) => (
              <li key={item.title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#ff8a1f]/50 bg-[#ff8a1f]/10 font-heading text-sm font-black text-[#ffb066]">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-heading text-lg font-black uppercase leading-tight tracking-tight">{item.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-white/70">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href={href}
            className="group mt-8 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_45%,#ffb066_100%)] px-7 text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,0.95)]"
          >
            {c.cta}
            <IconArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        {/* Three vertical films side by side, each on the screen of its app. */}
        <div className="mx-auto grid w-full max-w-[46rem] grid-cols-3 gap-2.5 sm:gap-4">
          {FILMS.map(({ clip, app, views }, index) => (
            <Link
              key={clip.id}
              href={href}
              aria-label={c.cta}
              tabIndex={-1}
              className={cn(
                "@container relative block aspect-[9/16] cursor-pointer overflow-hidden rounded-[8%/4.5%] border border-white/10 bg-black shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-300 ease-out hover:border-[#ff7a1a]/60 hover:shadow-[0_0_0_1px_rgba(255,122,26,0.35),0_30px_60px_-28px_rgba(255,106,20,0.4)]"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- the pull zone serves posters only with the site as referrer */}
              <img
                src={bunnyThumbnailUrl(clip)}
                alt=""
                loading="lazy"
                referrerPolicy="origin"
                // A film Bunny is still preparing has no still yet: the dark frame shows until it does.
                onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
                className="absolute inset-0 size-full object-contain"
              />
              <AmbientFilm clip={clip} fit="contain" />
              <TrendAppScreen app={app} caption={c.captions[index]} views={views} copy={c.apps} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
