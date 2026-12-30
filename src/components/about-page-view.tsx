"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { IconBrandLinkedinFilled, IconUsersGroup } from "@tabler/icons-react";
import { AccountShell, ACCOUNT_CARD } from "@/components/account-shell";
import { WhyUsSection } from "@/components/why-us-section";
import { useLanguage } from "@/lib/i18n/language-context";
import { openDiscount } from "@/lib/discount";
import { careersPath } from "@/lib/routes";
import { bunny, bunnyMp4Url, bunnyThumbnailUrl } from "@/lib/bunny-stream";
import { TEAM_MEMBERS } from "@/lib/team-members";

/** The film under the title: "KeplerBay Launch", the 30-second motion graphics overview of Keplerbay (the owner,
 *  29-12-2026; it replaced the 15-second launch film `a9efb9af-…`). Bunny Stream, library 750681. */
const ABOUT_FILM = bunny("f85ef168-a6b4-4d75-89d6-4a4c2d0b94ca");

const EASE = [0.22, 1, 0.36, 1] as const;

/** The orange pearl - the site's gradient. */
const PEARL = "linear-gradient(115deg,#ff5e00 0%,#ff8a1f 30%,#ffd2a1 48%,#ff9a3c 62%,#ff5e00 100%)";

/** A block that rises in once as it comes on screen. */
const RISE = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: EASE },
} as const;

/** The LinkedIn badge: their blue, a soft edge of light, a small lift when it links somewhere. */
const LINKEDIN_BADGE =
  "flex size-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(160deg,#2a86dd_0%,#0a66c2_55%,#084f97_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_-8px_rgba(10,102,194,0.9)] transition-[transform,filter] duration-200 ease-out";

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/**
 * `/about` (English site): the big "We make AI video" title with what you never need - no learning curve, no prompts -
 * struck through in red under it, the film, a short text on why we do this, "what we bring" (`WhyUsSection`), the San
 * Francisco skyline, the team in small boxes (round photo, title, the background each brings, a LinkedIn badge), the latest update - we are launching in the US, with the 20% first-order
 * discount - and "Join our team". Copy in the dictionary under `about`, the people in `lib/team-members.ts`.
 */
export function AboutPageView() {
  const { t, language } = useLanguage();
  const a = t.about;

  return (
    <AccountShell sideNav={false}>
      {/* Title */}
      <header className="mt-8 sm:mt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{a.eyebrow}</p>
        <h1 className="mt-3 font-heading text-[clamp(44px,8vw,132px)] leading-[0.92] font-black uppercase tracking-[-0.015em] text-balance">
          {a.title1}{" "}
          <span className="bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_30%,#ffd2a1_48%,#ff9a3c_62%,#ff5e00_100%)] bg-clip-text text-transparent">
            {a.title2}
          </span>
        </h1>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[clamp(18px,1.8vw,28px)] font-semibold text-white/75">
          {a.crossed.map((item) => (
            <span key={item} className="line-through decoration-red-500 decoration-[3px]">
              {item}
            </span>
          ))}
        </p>
      </header>

      {/* The film, right under the title, in a rounded 16:9 frame: muted and looping, native controls for sound. */}
      <motion.div {...RISE} className="relative mt-10 overflow-hidden rounded-[2rem] border border-white/10 bg-black shadow-[0_40px_90px_-40px_rgba(255,106,20,0.45)] sm:mt-14 sm:rounded-[2.5rem]">
        <video
          src={bunnyMp4Url(ABOUT_FILM, 720)}
          poster={bunnyThumbnailUrl(ABOUT_FILM)}
          muted
          loop
          playsInline
          autoPlay
          controls
          preload="metadata"
          className="aspect-video w-full object-cover"
        />
      </motion.div>

      {/* Who we are, what we do */}
      <motion.div {...RISE} className="mt-12 flex max-w-[64ch] flex-col gap-5 text-[clamp(17px,1.45vw,22px)] leading-relaxed text-white/80 sm:mt-16">
        {a.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </motion.div>

      {/* What we bring: doing it yourself, or with us */}
      <WhyUsSection className="mt-20 sm:mt-28" />

      {/* The San Francisco skyline, spread edge to edge across the screen, between the story and the team. */}
      <motion.div
        {...RISE}
        className="relative left-1/2 mt-16 w-screen -translate-x-1/2 overflow-hidden border-y border-white/10 shadow-[0_40px_90px_-40px_rgba(255,106,20,0.45)] sm:mt-24"
      >
        <div className="relative aspect-[4/3] sm:aspect-[16/8] lg:aspect-[21/8] 2xl:aspect-[24/8]">
          <Image src="/about-san-francisco.jpg" alt={a.imageAlt} fill sizes="100vw" className="object-cover" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-[linear-gradient(to_top,rgba(0,0,0,0.55),transparent)]" />
        </div>
      </motion.div>

      {/* The team */}
      <section className="mt-20 sm:mt-28">
        <motion.div {...RISE}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{a.team.eyebrow}</p>
          <h2 className="mt-3 font-heading text-[clamp(30px,3.8vw,60px)] font-black uppercase leading-[0.95] tracking-[-0.01em] text-balance">
            {a.team.title1} <span className="text-section-accent">{a.team.title2}</span>
          </h2>
        </motion.div>
        <p className="mt-4 max-w-[62ch] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-white/70">{a.team.lead}</p>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {TEAM_MEMBERS.map((member, index) => (
            <motion.li
              key={member.name}
              initial={RISE.initial}
              whileInView={RISE.whileInView}
              viewport={RISE.viewport}
              transition={{ ...RISE.transition, delay: index * 0.1 }}
              className={`${ACCOUNT_CARD} group/team relative overflow-hidden p-5 transition-[border-color,box-shadow] duration-300 ease-out hover:border-[#ff8a1f]/45 hover:shadow-[0_24px_60px_-30px_rgba(255,106,20,0.6)]`}
            >
              <span aria-hidden className="pointer-events-none absolute -top-16 -left-16 size-48 bg-[radial-gradient(closest-side,rgba(255,94,0,0.2),transparent)]" />
              <div className="relative flex items-center gap-4">
                {/* The photo in a small circle with a pearl ring (the initials where there is none yet). */}
                <span className="size-16 shrink-0 rounded-full p-0.5" style={{ background: PEARL }}>
                  <span className="relative flex size-full items-center justify-center overflow-hidden rounded-full bg-[#141518] font-heading text-lg font-black text-[#ffb066]">
                    {member.photo ? <Image src={member.photo} alt={member.name} fill sizes="128px" className="object-cover object-top" /> : initialsOf(member.name)}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading text-lg font-black uppercase leading-tight">{member.name}</h3>
                  <p className="mt-0.5 text-[13px] font-semibold leading-snug text-[#ff8a1f]">{member.role}</p>
                </div>
                {member.linkedin ? (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={a.team.linkedin.replace("{name}", member.name)}
                    className={`${LINKEDIN_BADGE} cursor-pointer hover:-translate-y-0.5 hover:brightness-115`}
                  >
                    <IconBrandLinkedinFilled className="size-5" aria-hidden />
                  </a>
                ) : (
                  <span aria-hidden className={LINKEDIN_BADGE}>
                    <IconBrandLinkedinFilled className="size-5" />
                  </span>
                )}
              </div>
              <p className="relative mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-white/75">
                <span className="font-semibold text-white">
                  ({a.team.brings.replace("{field}", member.brings)})
                </span>{" "}
                {member.bio}
              </p>
            </motion.li>
          ))}
        </ul>
      </section>

      {/* Mission and vision, under the team */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        {[a.mission, a.vision].map((block, index) => (
          <motion.div
            key={block.eyebrow}
            initial={RISE.initial}
            whileInView={RISE.whileInView}
            viewport={RISE.viewport}
            transition={{ ...RISE.transition, delay: index * 0.1 }}
            className={`${ACCOUNT_CARD} relative overflow-hidden p-7 sm:p-10`}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-16 -bottom-20 size-72 bg-[radial-gradient(closest-side,rgba(255,94,0,0.22),transparent)]"
            />
            <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{block.eyebrow}</p>
            <h2 className="relative mt-3 font-heading text-[clamp(24px,2.6vw,40px)] font-black uppercase leading-[0.98] tracking-[-0.01em] text-balance">
              {block.title}
            </h2>
            <p className="relative mt-4 text-[clamp(15px,1.15vw,18px)] leading-relaxed text-white/75">{block.text}</p>
          </motion.div>
        ))}
      </section>

      {/* Latest updates */}
      <section className="mt-20 sm:mt-28">
        <motion.div {...RISE}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{a.updates.eyebrow}</p>
        </motion.div>
        <motion.article
          {...RISE}
          // The card's ground is the navy picture with the waving flag in its right corner (`public/about-us-flag-2.jpg`).
          className="relative mt-4 overflow-hidden rounded-[2rem] border border-white/15 bg-[#151d3a] bg-cover bg-no-repeat bg-[position:right_top] p-7 shadow-[0_30px_80px_-40px_rgba(30,50,140,0.7)] max-sm:pt-[9.5rem] sm:p-10 lg:p-12"
          style={{ backgroundImage: "url(/about-us-flag-2.jpg)" }}
        >
          <div className="relative flex flex-col items-start gap-8">
            <div className="max-w-[56ch] lg:max-w-[48%]">
              <h2 className="font-heading text-[clamp(26px,3.2vw,48px)] font-black uppercase leading-[0.98] tracking-[-0.01em] text-balance">
                {a.updates.title}
              </h2>
              <p className="mt-4 text-[clamp(15px,1.15vw,18px)] leading-relaxed text-white/70">{a.updates.text}</p>
            </div>
            <button
              type="button"
              onClick={openDiscount}
              className="inline-flex min-h-14 shrink-0 cursor-pointer items-center justify-center rounded-full px-8 py-3 text-center text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,0.95)]"
              style={{ background: "linear-gradient(115deg,#ff5e00 0%,#ff8a1f 45%,#ffb066 100%)" }}
            >
              {a.updates.cta}
            </button>
          </div>
        </motion.article>
      </section>

      {/* Join our team */}
      <section className="mt-6">
        <motion.div {...RISE} className={`${ACCOUNT_CARD} flex flex-col gap-5 p-7 sm:flex-row sm:items-center sm:gap-8 sm:p-10`}>
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl p-px" style={{ background: PEARL }}>
            <span className="flex size-full items-center justify-center rounded-[15px] bg-[#141518]">
              <IconUsersGroup className="size-7 text-[#ffb066]" stroke={1.6} aria-hidden />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{a.hiring.eyebrow}</p>
            <h2 className="mt-2 font-heading text-[clamp(22px,2.4vw,34px)] font-black uppercase leading-tight">{a.hiring.title}</h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-white/65 sm:text-base">{a.hiring.text}</p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
            <Link
              href={careersPath(language)}
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full px-6 text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,0.95)]"
              style={{ background: "linear-gradient(115deg,#ff5e00 0%,#ff8a1f 45%,#ffb066 100%)" }}
            >
              {a.hiring.cta}
            </Link>
          </div>
        </motion.div>
      </section>
    </AccountShell>
  );
}
