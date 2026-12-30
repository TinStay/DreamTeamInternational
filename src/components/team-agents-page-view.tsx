"use client";

import { motion } from "motion/react";
import { IconArrowRight, IconCheck, IconMail, IconPalette, IconRocket, IconTools, IconUsersGroup } from "@tabler/icons-react";
import { AccountShell, ACCOUNT_CARD } from "@/components/account-shell";
import { useLanguage } from "@/lib/i18n/language-context";
import Link from "next/link";
import { emailHref } from "@/lib/contact-info";
import { pricingPath } from "@/lib/routes";

const EASE = [0.22, 1, 0.36, 1] as const;

const PEARL = "linear-gradient(115deg,#ff5e00 0%,#ff8a1f 30%,#ffd2a1 48%,#ff9a3c 62%,#ff5e00 100%)";

const RISE = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.7, ease: EASE },
} as const;

const WHY_ICONS = [IconTools, IconPalette, IconUsersGroup, IconRocket];

const BUTTON =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-full px-7 text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,0.95)] disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0";
const BUTTON_BG = { background: "linear-gradient(115deg,#ff5e00 0%,#ff8a1f 45%,#ffb066 100%)" };

/** `/services/ai-video-agents` - the service for companies with their own marketing or video team (the owner, 28-12-2026):
 * Keplerbay sets up its AI agent workflow inside the company and trains the team. Scope and price are per company, so the
 * page ends on the email (there is no form on the site). Copy in the dictionary under `teamAgents`; the search topic is
 * "AI marketing agents" / "AI video agents" (US, 2,400 and 390 searches a month on 28-12-2026). */
export function TeamAgentsPageView() {
  const { t, language } = useLanguage();
  const c = t.teamAgents;

  return (
    <AccountShell sideNav={false}>
      <header className="mt-8 max-w-4xl sm:mt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{c.eyebrow}</p>
        <h1 className="mt-3 font-heading text-[clamp(38px,6vw,96px)] leading-[0.94] font-black uppercase tracking-[-0.015em] text-balance">
          {c.title1} <span className="bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_30%,#ffd2a1_48%,#ff9a3c_62%,#ff5e00_100%)] bg-clip-text text-transparent">{c.title2}</span>
        </h1>
        <p className="mt-6 max-w-[62ch] text-[clamp(16px,1.3vw,21px)] leading-relaxed text-white/75">{c.lead}</p>
        <a href={emailHref(c.direct.subject)} className={`${BUTTON} mt-8`} style={BUTTON_BG}>
          {c.cta}
        </a>
      </header>

      <section aria-labelledby="why-heading" className="mt-16">
        <h2 id="why-heading" className="font-heading text-[clamp(24px,2.6vw,40px)] font-black uppercase leading-tight tracking-tight">
          {c.whyTitle}
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {c.why.map((item, index) => {
            const Icon = WHY_ICONS[index % WHY_ICONS.length];
            return (
              <motion.li
                key={item.title}
                initial={RISE.initial}
                whileInView={RISE.whileInView}
                viewport={RISE.viewport}
                transition={{ ...RISE.transition, delay: (index % 2) * 0.1 }}
                className={`${ACCOUNT_CARD} relative overflow-hidden p-7 sm:p-9`}
              >
                <span aria-hidden className="pointer-events-none absolute top-2 right-5 font-heading text-8xl font-black leading-none text-white/[0.04]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="relative flex size-12 items-center justify-center rounded-2xl p-px" style={{ background: PEARL }}>
                  <span className="flex size-full items-center justify-center rounded-[15px] bg-[#141518]">
                    <Icon className="size-6 text-[#ffb066]" stroke={1.6} aria-hidden />
                  </span>
                </span>
                <h3 className="relative mt-5 font-heading text-[clamp(20px,1.9vw,28px)] font-black uppercase leading-tight tracking-tight">{item.title}</h3>
                <p className="relative mt-3 text-[15px] leading-relaxed text-white/70">{item.text}</p>
              </motion.li>
            );
          })}
        </ul>
      </section>

      <div className="mt-16">
        <motion.div {...RISE} className="grid gap-6 lg:grid-cols-2">
          <section className={`${ACCOUNT_CARD} p-7 sm:p-9`}>
            <h2 className="font-heading text-[clamp(20px,2vw,28px)] font-black uppercase leading-tight">{c.lookingTitle}</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {c.looking.map((who) => (
                <li key={who} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-white/80">
                  <span className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[linear-gradient(115deg,#ff5e00,#ff9a3c)] text-white">
                    <IconCheck className="size-3" stroke={3} aria-hidden />
                  </span>
                  {who}
                </li>
              ))}
            </ul>
          </section>

          <section className={`${ACCOUNT_CARD} p-7 sm:p-9`}>
            <h2 className="font-heading text-[clamp(20px,2vw,28px)] font-black uppercase leading-tight">{c.stepsTitle}</h2>
            <ol className="mt-5 flex flex-col gap-5">
              {c.steps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#ff8a1f]/50 bg-[#ff8a1f]/10 font-heading text-sm font-black text-[#ffb066]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-heading text-lg font-black uppercase leading-tight tracking-tight">{step.title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-white/70">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className={`${ACCOUNT_CARD} flex flex-col gap-4 p-7 lg:col-span-2 sm:flex-row sm:items-center sm:justify-between sm:p-9`}>
            <div>
              <h2 className="font-heading text-[clamp(18px,1.7vw,24px)] font-black uppercase leading-tight">{c.direct.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-white/65">{c.direct.text}</p>
            </div>
            <a
              href={emailHref(c.direct.subject)}
              className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white/90 transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/10"
            >
              <IconMail className="size-5 text-[#ffb066]" stroke={1.8} aria-hidden />
              {c.direct.cta}
            </a>
          </section>
        </motion.div>
      </div>

      <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm leading-relaxed text-white/60">
        {c.note}
        <Link href={`${pricingPath(language)}?for=business`} className="group inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#ffb066] transition-colors duration-200 ease-out hover:text-white">
          {c.noteCta}
          <IconArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
        </Link>
      </p>
    </AccountShell>
  );
}
