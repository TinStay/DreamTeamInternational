"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ACCOUNT_CARD } from "@/components/account-shell";
import { useLanguage } from "@/lib/i18n/language-context";
import { planPath, portfolioPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

const BUTTON =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_45%,#ffb066_100%)] px-6 text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,0.95)]";
const BUTTON_OUTLINE =
  "inline-flex h-12 cursor-pointer items-center justify-center rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white/90 transition-[transform,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-white/60 hover:bg-white/10";

/**
 * The band a page ends on: "Get your plan" (the price list) and the films. It stands where the quote form used to be -
 * Keplerbay sells plans at list prices, so there are no quotes and no contact forms on the site.
 */
export function GetPlanBand({ className }: { className?: string }) {
  const { t, language } = useLanguage();
  const s = t.services;
  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cn(ACCOUNT_CARD, "flex flex-col gap-6 p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10", className)}
    >
      <div className="max-w-[56ch]">
        <h2 className="font-heading text-[clamp(22px,2.4vw,36px)] leading-tight font-black uppercase tracking-tight">{s.ctaHeading}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-white/65 sm:text-base">{s.ctaSubtitle}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-3">
        <Link href={planPath(language)} className={BUTTON}>
          {s.planCta}
        </Link>
        <Link href={portfolioPath(language)} className={BUTTON_OUTLINE}>
          {s.workCta}
        </Link>
      </div>
    </motion.section>
  );
}
