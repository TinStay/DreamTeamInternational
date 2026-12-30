"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { ACCOUNT_CARD, AccountShell } from "@/components/account-shell";
import { Lightbox, Tile, useCentreTile } from "@/components/portfolio/portfolio-grid";
import { GetPlanBand } from "@/components/get-plan-band";
import { PlanFit } from "@/components/services/plan-fit";
import { VideoTypeCards } from "@/components/services/video-type-cards";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useReservedAccordionHeight } from "@/lib/use-reserved-accordion-height";
import { AmbientFilm } from "@/components/ui/ambient-film";
import { bunnyThumbnailUrl } from "@/lib/bunny-stream";
import { useLanguage } from "@/lib/i18n/language-context";
import { PROJECTS } from "@/lib/projects";
import { planPath, portfolioPath, projectPath } from "@/lib/routes";
import { VIDEO_TYPES, tileOf, type VideoTypeFilm, type VideoTypeKey } from "@/lib/services/video-types";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

/*
 * The page of one kind of video (`/services/ai-video/<slug>`). Top to bottom: the hero (the kind's film in a big rounded
 * frame, a dark blend under the copy, the h1, one line, the two buttons, three numbers) · the films · what it is used for
 * (a sticky heading beside the uses on hairlines) · case studies, where there is an international one · how it works · who
 * orders it and on which plan (`PlanFit`) · questions, the price first · four other kinds · the closing band to the plans. What differs between the pages is data: `lib/services/video-types.ts` (films,
 * cases) and `content/video-types/en.ts` (words).
 */

const BUTTON =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_45%,#ffb066_100%)] px-6 text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,0.95)]";
const BUTTON_OUTLINE =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/20 px-6 text-[15px] font-semibold text-white backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-white/70 hover:bg-white/10";
const TEXT_LINK = "group inline-flex items-center gap-1.5 text-[15px] font-semibold text-white/80 transition-colors duration-200 hover:text-white";
const ARROW = "size-4 text-[#ff8a1f] transition-transform duration-200 ease-out group-hover:translate-x-1";

const SECTION = "mt-20 lg:mt-28";
const H2 = "font-heading text-[clamp(28px,3.6vw,56px)] leading-[1] font-black uppercase tracking-tight text-balance";
/** A sticky heading column beside the content. */
const SPLIT = "grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16";

export function VideoTypePageView({ kind }: { kind: VideoTypeKey }) {
  const questionsRef = useReservedAccordionHeight<HTMLDivElement>();
  const { t, language } = useLanguage();
  const shared = t.videoTypes.shared;
  const copy = t.videoTypes.pages[kind];
  const data = VIDEO_TYPES[kind];
  const [lead, ...rest] = copy.intro;
  const questions = [copy.price, ...copy.faq];

  return (
    <AccountShell sideNav={false}>
      <section className="relative isolate flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-[2rem] border border-white/10 bg-[#0c0d10] lg:min-h-[min(46rem,calc(100svh-12rem))] lg:rounded-[2.5rem]">
        {/* The film fills the frame on a phone and its right two thirds from lg, melting into the dark under the copy. */}
        <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-full overflow-hidden lg:w-[72%]">
          <Image src={`/packages/${kind}.webp`} alt="" fill priority sizes="(min-width: 1024px) 72vw, 100vw" className="object-cover" />
          {data.heroFilm ? <AmbientFilm clip={data.heroFilm} /> : null}
          <span className="absolute inset-0 bg-[linear-gradient(0deg,#0c0d10_4%,rgba(12,13,16,0.9)_55%,rgba(12,13,16,0.6)_72%,transparent_92%)] lg:-left-px lg:bg-[linear-gradient(90deg,#0c0d10_0%,rgba(12,13,16,0.72)_28%,rgba(12,13,16,0.08)_62%,transparent_100%)]" />
        </div>
        <div className="px-6 pt-56 pb-8 sm:px-10 sm:pb-10 lg:max-w-[min(50rem,58%)] lg:px-14 lg:pt-16 lg:pb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{copy.tagline}</p>
          <h1 className="mt-3 font-heading text-[clamp(38px,5.2vw,84px)] leading-[0.94] font-black uppercase tracking-[-0.015em] text-balance">
            {copy.h1.lead} <span className="text-section-accent">{copy.h1.accent}</span>
          </h1>
          <p className="mt-5 max-w-[50ch] text-[clamp(16px,1.2vw,20px)] leading-relaxed text-white/85">{lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={planPath(language)} className={BUTTON}>
              {t.services.planCta}
            </Link>
            <Link href={`${portfolioPath(language)}?category=${kind}`} className={BUTTON_OUTLINE}>
              {t.services.workCta}
            </Link>
          </div>
          <dl className="mt-9 grid grid-cols-3 gap-4 border-t border-white/20 pt-6 sm:gap-8">
            {shared.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-xs leading-snug text-white/70 sm:text-sm">{stat.label}</dt>
                <dd className="font-heading text-2xl font-black tabular-nums sm:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Films kind={kind} title={copy.examples.title} text={copy.examples.text} />

      <section aria-labelledby="uses-title" className={cn(SECTION, SPLIT)}>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="uses-title" className={H2}>
            {copy.useCases.title}
          </h2>
          {rest.map((paragraph) => (
            <p key={paragraph} className="mt-5 max-w-[54ch] text-base leading-relaxed text-white/70 lg:text-lg">
              {paragraph}
            </p>
          ))}
        </div>
        <ul className="border-t border-white/12">
          {copy.useCases.items.map((item) => (
            <li key={item} className="flex gap-4 border-b border-white/12 py-5 text-lg leading-snug lg:py-7 lg:text-2xl">
              <IconCheck className="mt-1 size-5 shrink-0 text-[#ff8a1f] lg:size-6" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </section>

      {data.cases.length ? (
        <section aria-labelledby="cases-title" className={SECTION}>
          <h2 id="cases-title" className={H2}>
            {shared.casesTitle}
          </h2>
          <ul className={cn("mt-8 grid gap-4", data.cases.length > 1 && "md:grid-cols-2")}>
            {data.cases.map((id) => {
              const project = PROJECTS.find((candidate) => candidate.id === id)!;
              const item = t.projects.items[id];
              return (
                <li key={id}>
                  <Link
                    href={projectPath(language, id)}
                    className="group relative isolate flex aspect-[4/3] cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-[#141518] p-6 transition-[border-color,box-shadow] duration-300 ease-out hover:border-[#ff7a1a]/60 hover:shadow-[0_0_0_1px_rgba(255,122,26,0.35),0_30px_60px_-28px_rgba(255,106,20,0.4)] sm:aspect-video lg:aspect-[5/2] lg:p-8"
                  >
                    {project.cover ? (
                      <>
                        <span
                          aria-hidden
                          className="absolute inset-0 -z-10"
                          style={{
                            backgroundColor: project.cover.ground,
                            backgroundImage: `radial-gradient(60% 90% at 78% 55%, color-mix(in srgb, ${project.cover.accent} 55%, transparent) 0%, transparent 70%)`,
                          }}
                        />
                        {/* The key visual stands on the right, its edges fading into the ground. */}
                        <span
                          aria-hidden
                          className="absolute inset-y-0 right-0 -z-10 w-[46%] [mask-image:linear-gradient(90deg,transparent_0%,black_55%,black_100%)] transition-transform duration-700 ease-out group-hover:scale-[1.03] max-sm:w-[58%] max-sm:opacity-60 lg:w-[38%]"
                        >
                          <Image src={project.cover.image} alt="" fill sizes="(min-width: 1024px) 40vw, 60vw" className="object-cover object-top" />
                        </span>
                        <span
                          aria-hidden
                          className="absolute inset-0 -z-10"
                          style={{ backgroundImage: `linear-gradient(90deg, ${project.cover.ground} 0%, color-mix(in srgb, ${project.cover.ground} 70%, transparent) 42%, transparent 70%)` }}
                        />
                      </>
                    ) : (
                      <>
                        {project.clip ? (
                          // eslint-disable-next-line @next/next/no-img-element -- the pull zone serves posters only with the site as referrer
                          <img
                            src={bunnyThumbnailUrl(project.clip)}
                            alt=""
                            loading="lazy"
                            referrerPolicy="origin"
                            className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : null}
                        <span aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.5)_40%,rgba(0,0,0,0.05)_80%)]" />
                      </>
                    )}
                    {project.cover ? (
                      <Image src={project.cover.logo} alt={item.name} width={412} height={124} className="mb-auto h-10 w-auto self-start sm:h-12 lg:h-16" />
                    ) : (
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ffb066]">{item.name}</span>
                    )}
                    <span className="mt-2 max-w-[26ch] font-heading text-2xl leading-[1.05] font-black uppercase tracking-tight lg:text-3xl">{item.headline}</span>
                    <span className={cn(TEXT_LINK, "mt-3")}>
                      {shared.viewCase}
                      <IconArrowRight className={ARROW} aria-hidden />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="process-title" className={SECTION}>
        <h2 id="process-title" className={H2}>
          {shared.process.title}
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {shared.process.steps.map((step, index) => (
            <li key={step.title} className={cn(ACCOUNT_CARD, "p-6 lg:p-7")}>
              <span aria-hidden className="text-section-accent font-heading text-4xl font-black">
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/70">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <PlanFit fits={copy.fits} kind={copy.name} className={SECTION} />

      <section aria-labelledby="faq-title" className={cn(SECTION, SPLIT)}>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="faq-title" className={H2}>
            {shared.faqTitle}
          </h2>
          <Link href={planPath(language)} className={cn(TEXT_LINK, "mt-6")}>
            {shared.seePricing}
            <IconArrowRight className={ARROW} aria-hidden />
          </Link>
        </div>
        {/* Closed answers stay in the HTML, so search engines and assistants read every one. */}
        {/* The height with the longest answer open is reserved, so the page below stays still when a question opens. */}
        <div ref={questionsRef} className="relative">
        <Accordion hiddenUntilFound defaultValue={[questions[0].q]} className="gap-2.5">
          {questions.map((item) => (
            <AccordionItem
              key={item.q}
              value={item.q}
              className="rounded-2xl border border-white/10 bg-[#141518] px-5 transition-[background-color,border-color] duration-200 ease-out hover:border-white/20 hover:bg-[#17181c] sm:px-7"
            >
              <AccordionTrigger className="py-5 text-base font-semibold text-white transition-[transform,color] duration-200 ease-out hover:translate-x-1 hover:no-underline lg:text-lg">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-[15px] leading-relaxed text-white/70 lg:text-base">
                <p>{item.a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        </div>
      </section>

      <VideoTypeCards title={shared.related} relatedTo={kind} className={SECTION} />

      <GetPlanBand className={SECTION} />
    </AccountShell>
  );
}

/** The films, muted under the pointer, the full player on a click (the portfolio's own tiles). */
function Films({ kind, title, text }: { kind: VideoTypeKey; title: string; text: string }) {
  const { t, language } = useLanguage();
  const shared = t.videoTypes.shared;
  const { wide, tall } = VIDEO_TYPES[kind];
  const [open, setOpen] = useState<{ film: VideoTypeFilm; orientation: "wide" | "tall" } | null>(null);
  const coarse = useMediaQuery("(hover: none)");
  const active = useCentreTile(coarse, kind);

  const tile = (film: VideoTypeFilm, orientation: "wide" | "tall") => {
    const item = tileOf(kind, film, orientation);
    return <Tile item={item} active={item.id === active} label={film.title} playLabel={shared.play} onOpen={() => setOpen({ film, orientation })} />;
  };

  /** The place of a film still to be chosen. */
  const soon = (orientation: "wide" | "tall") => (
    <div
      className={cn(
        "grid place-items-center rounded-2xl border border-dashed border-white/20 bg-[#141518] p-2 text-center text-sm font-medium text-white/60",
        orientation === "wide" ? "aspect-video" : "aspect-[9/16]"
      )}
    >
      {shared.comingSoon}
    </div>
  );

  return (
    <section aria-labelledby="films-title" className={SECTION}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 id="films-title" className={H2}>
            {title}
          </h2>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-white/70 lg:text-lg">{text}</p>
        </div>
        {/* No link while the page still waits for its first film: its category on Our Work would be empty. */}
        {[...wide, ...tall].some(Boolean) && (
          <Link href={`${portfolioPath(language)}?category=${kind}`} className={TEXT_LINK}>
            {shared.allWork}
            <IconArrowRight className={ARROW} aria-hidden />
          </Link>
        )}
      </div>

      {tall.length && !wide.length ? (
        // Vertical films only: three in a row on phones, all of them in one row from lg.
        <ul className={cn("mt-8 grid grid-cols-3 gap-3 lg:gap-4", tall.length > 6 ? "lg:grid-cols-7" : tall.length > 3 && "lg:grid-cols-6")}>
          {tall.map((film, index) => (
            <li key={film?.id ?? `soon-${index}`}>{film ? tile(film, "tall") : soon("tall")}</li>
          ))}
        </ul>
      ) : tall.length && wide.length > 1 ? (
        // Several of each (the owner, 28-12-2026): the wide films in a row first, then the vertical ones in a row of their own.
        <>
          <ul className={cn("mt-8 grid gap-3 sm:grid-cols-2 lg:gap-4", wide.length > 2 && (wide.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"))}>
            {wide.map((film, index) => (
              <li key={film?.id ?? `soon-${index}`} className={cn(wide.length % 2 === 1 && index === wide.length - 1 && "sm:max-lg:col-span-2")}>
                {film ? tile(film, "wide") : soon("wide")}
              </li>
            ))}
          </ul>
          <ul className={cn("mt-3 grid gap-3 lg:mt-4 lg:gap-4", tall.length === 2 ? "grid-cols-2 lg:mx-auto lg:w-1/2" : tall.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-3", tall.length > 4 && "lg:grid-cols-6")}>
            {tall.map((film, index) => (
              <li key={film?.id ?? `soon-${index}`}>{film ? tile(film, "tall") : soon("tall")}</li>
            ))}
          </ul>
        </>
      ) : tall.length ? (
        // One wide film beside the vertical ones, the columns in the films' own ratios so all stand equally tall from lg.
        <ul className="mt-8 grid grid-cols-3 gap-3 lg:grid-cols-[1.7778fr_0.5625fr_0.5625fr_0.5625fr] lg:gap-4">
          {wide.filter((film) => film !== null).map((film) => (
            <li key={film.id} className="col-span-3 lg:col-span-1">
              {tile(film, "wide")}
            </li>
          ))}
          {tall.map((film, index) => (
            <li key={film?.id ?? `soon-${index}`}>{film ? tile(film, "tall") : soon("tall")}</li>
          ))}
        </ul>
      ) : (
        // A single film (the short dramas page's five-minute film) is the page's showpiece: one big frame in the middle.
        <ul className={cn("mt-8 grid gap-3 lg:gap-4", wide.length === 1 ? "mx-auto max-w-5xl" : "sm:grid-cols-2", wide.length > 2 && (wide.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"))}>
          {wide.map((film, index) => (
            // An odd last film would sit alone in the two-column row.
            <li key={film?.id ?? `soon-${index}`} className={cn(wide.length % 2 === 1 && index === wide.length - 1 && "sm:max-lg:col-span-2")}>
              {film ? (
                tile(film, "wide")
              ) : (
                soon("wide")
              )}
            </li>
          ))}
        </ul>
      )}

      <Lightbox
        item={open ? tileOf(kind, open.film, open.film.player ?? open.orientation) : null}
        label={open?.film.title ?? ""}
        closeLabel={shared.close}
        onClose={() => setOpen(null)}
      />
    </section>
  );
}
