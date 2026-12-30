"use client";

import { AmbientFilm } from "@/components/ui/ambient-film";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconArrowUpRight } from "@tabler/icons-react";
import { TigerCta } from "@/components/hero-tiger/tiger-cta";
import { useLanguage } from "@/lib/i18n/language-context";
import { PACKAGE_FILMS } from "@/lib/package-films";
import { portfolioPath, pricingPath, videoTypePath } from "@/lib/routes";
import { isVideoTypeKey } from "@/lib/services/video-types";
import { cn } from "@/lib/utils";

/** The kinds of video in the grid, in order: the header's tabs first, then the rest. Words in `packages.items`, the
 *  picture at `public/packages/<key>.webp` (1200 x 675). */
const PACKAGES = [
  "socialAds",
  "corporate",
  "tvAds",
  "productVideos",
  "brandMascots",
  "motionGraphics",
  "launchVideos",
  "explainerVideos",
  "ugcAds",
  "realEstate",
  "musicVideos",
  "trendVideos",
  "shortDramas",
  "bookTrailers",
] as const;

/** How wide the "Explore all videos" box is, by how many cards' places the last row has left (a full row of its own
 *  when the cards fill theirs): it always closes the grid, so no row ends on a gap (the owner, 29-12-2026). */
const REST_SM: Record<number, string> = { 1: "sm:max-lg:col-span-1", 2: "sm:max-lg:col-span-2" };
const REST_LG: Record<number, string> = { 1: "lg:max-xl:col-span-2", 2: "lg:max-xl:col-span-4", 3: "lg:max-xl:col-span-6" };
const REST_XL: Record<number, string> = { 1: "xl:col-span-2", 2: "xl:col-span-4", 3: "xl:col-span-6", 4: "xl:col-span-8" };
/** The places left in the last row of `perRow` cards. */
const rest = (perRow: number) => perRow - (PACKAGES.length % perRow);

/**
 * The English home page's "Find the package that fits your needs" (in place of the services + quote wizard): a
 * left-aligned heading on the page margin, then a grid of the kinds of video we make. Each card is its picture with only
 * the name on it (Archivo, on a soft black gradient) - and where there is a film for the kind (`lib/package-films.ts`)
 * it plays over the picture while the card is on screen; on hover - or keyboard focus - the picture dims to half black, the
 * name rises and its line and two buttons slide in under it: get the package (the plans) or see examples (the
 * portfolio). On a touch screen, which has no hover, the details are always shown. The two buttons take the bigger
 * size and the arrow only from a 24rem card - at 20rem "See examples" ran out of the card and was cut (the owner,
 * 21-12-2026). Under the grid, one way on: compare the packages (the orange pill, the plans). The cards stand still: they
 * used to tip up out of the floor with the scroll, and a card near the bottom of the screen looked cut off (the owner,
 * 22-12-2026) - nothing about a card depends on where it is on the screen now, and it is never shorter than its open
 * content (`min-h`).
 */
export function PackagesSection() {
  const { t, language } = useLanguage();
  const p = t.packages;
  const items = p.items as Record<string, { title: string; line: string }>;
  const plansHref = `${pricingPath(language)}?for=individual`;
  const router = useRouter();
  // A kind with its own page opens it (examples, process, price); the others open the portfolio on their filter.
  const examplesHref = (key: string) => (isVideoTypeKey(key) ? videoTypePath(language, key) : `${portfolioPath(language)}?category=${key}`);

  return (
    <section id="packages" className="relative px-[max(1.25rem,3vw)] py-12 text-white sm:py-16">
      <header className="max-w-[min(100%,78rem)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{p.eyebrow}</p>
        <h2 className="mt-3 max-w-[24ch] font-heading text-[clamp(30px,3.8vw,60px)] font-black uppercase leading-[0.95] tracking-[-0.01em] text-balance">
          {p.title1} <span className="text-section-accent">{p.title2}</span>
        </h2>
        <p className="mt-4 max-w-[96ch] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-white/65">{p.subtitle}</p>
      </header>

      {/* Three cards in a row from lg and four from xl, each two columns of a finer grid, so the closing box can take
          whatever the last row has left (`REST_*`). */}
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-6 xl:grid-cols-8">
        {PACKAGES.map((key) => (
          <li key={key} className="lg:col-span-2">
          <div
            // The whole card opens the kind's page, like its "See examples" button (the owner, 28-12-2026); a click on
            // one of the two buttons goes where that button says. The buttons stay the real links for the keyboard.
            onClick={(event) => {
              if (!(event.target as HTMLElement).closest("a")) router.push(examplesHref(key));
            }}
            // Hover / focus-within drive everything inside through `group`; on a device without hover
            // (`[@media(hover:none)]`) the open state is simply the resting one.
            className="group @container relative cursor-pointer aspect-video min-h-[12.5rem] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141518] shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)] transition-[transform,border-color,box-shadow] duration-500 ease-out hover:border-[#ff7a1a]/45 hover:shadow-[0_30px_60px_-28px_rgba(255,106,20,0.35)] focus-within:border-[#ff7a1a]/45"
          >
            <Image
              src={`/packages/${key}.webp`}
              alt=""
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            {PACKAGE_FILMS[key] ? <AmbientFilm clip={PACKAGE_FILMS[key]} /> : null}
            {/* Resting: a soft black gradient under the name. Open: the whole picture at half black. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0.35)_35%,rgba(0,0,0,0)_60%)]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-black/50 opacity-0 transition-opacity duration-500 ease-out group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
            />

            <div className="absolute inset-x-0 bottom-0 p-4 @[20rem]:p-5">
              <h3 className="font-heading text-lg font-black uppercase leading-tight tracking-tight xl:text-xl">
                {items[key].title}
              </h3>
              {/* The details: collapsed to nothing at rest (a grid row from 0fr to 1fr, so the height animates),
                  sliding up and fading in on hover. */}
              <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
                <div className="min-h-0 overflow-hidden">
                  <div className="translate-y-3 opacity-0 transition-[opacity,transform] duration-500 ease-out group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/80">{items[key].line}</p>
                    <div className="mt-3 flex flex-nowrap items-center gap-1.5 @[24rem]:gap-2">
                      <Link
                        href={plansHref}
                        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_40%,#ffb066_100%)] px-3 text-xs font-semibold @[24rem]:px-3.5 @[24rem]:text-[13px] whitespace-nowrap text-white shadow-[0_8px_24px_-8px_rgba(255,106,20,0.7)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-8px_rgba(255,106,20,0.9)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {p.getPackage}
                        <IconArrowUpRight className="hidden size-3.5 @[24rem]:block" aria-hidden />
                      </Link>
                      <Link
                        href={examplesHref(key)}
                        // Eleven links with the same words go to eleven pages: each says which kind it is for.
                        aria-label={`${p.seeExamples}: ${items[key].title}`}
                        className="inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-white/40 bg-white/10 px-3 text-xs font-semibold @[24rem]:px-3.5 @[24rem]:text-[13px] whitespace-nowrap text-white backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-white/80 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {p.seeExamples}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </li>
        ))}
        {/* The closing box: all the films, on Our Work. It fills what the last row has left, as tall as the cards
            beside it; in a row of its own (phones) it is a low band. */}
        <li className={cn(REST_SM[rest(2)], REST_LG[rest(3)], REST_XL[rest(4)])}>
          <Link
            href={portfolioPath(language)}
            className="group relative flex h-full min-h-[12.5rem] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#ff7a1a]/30 bg-[radial-gradient(120%_140%_at_100%_0%,rgba(255,106,20,0.28)_0%,rgba(255,106,20,0.08)_38%,rgba(20,21,24,0)_70%),linear-gradient(180deg,#17181c_0%,#101114_100%)] p-5 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-500 ease-out hover:border-[#ff7a1a]/70 hover:shadow-[0_30px_60px_-28px_rgba(255,106,20,0.45)] focus-visible:border-[#ff7a1a]/70 focus-visible:outline-none sm:p-6 xl:p-7"
          >
            <span className="flex items-start justify-between gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{p.exploreAll.eyebrow}</span>
              <span
                aria-hidden
                className="grid size-11 shrink-0 place-items-center rounded-full bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_40%,#ffb066_100%)] text-white shadow-[0_8px_24px_-8px_rgba(255,106,20,0.7)] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 xl:size-12"
              >
                <IconArrowUpRight className="size-5" />
              </span>
            </span>
            <span className="mt-6 block">
              <span className="block font-heading text-[clamp(24px,2.6vw,40px)] font-black uppercase leading-[0.95] tracking-[-0.01em]">
                {p.exploreAll.title1} <span className="text-section-accent">{p.exploreAll.title2}</span>
              </span>
              <span className="mt-2 block max-w-[44ch] text-[13px] leading-snug text-white/70 xl:text-sm">{p.exploreAll.line}</span>
            </span>
          </Link>
        </li>
      </ul>

      <div className="mt-10">
        <TigerCta href={plansHref} label={p.compare} className="tiger-cta--orange" />
      </div>
    </section>
  );
}
