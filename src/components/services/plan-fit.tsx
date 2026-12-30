"use client";

import Link from "next/link";
import { IconArrowRight, IconStarFilled } from "@tabler/icons-react";
import { ACCOUNT_CARD } from "@/components/account-shell";
import type { VideoTypeCopy } from "@/content/video-types/en";
import { useLanguage } from "@/lib/i18n/language-context";
import { AUDIENCES, PLANS, formatPrice } from "@/lib/pricing";
import { planPath, pricingPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Every plan, in two rows (Individual, Business), with the one that fits this kind of video best highlighted in each
 * row and a sentence on why. Names, prices and volumes come from the price list; a card opens its own tab of it.
 */
export function PlanFit({ fits, kind, className }: { fits: VideoTypeCopy["fits"]; kind: string; className?: string }) {
  const { t, language } = useLanguage();
  const shared = t.videoTypes.shared;
  return (
    <section aria-labelledby="plans-title" className={className}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h2 id="plans-title" className="font-heading text-[clamp(28px,3.6vw,56px)] leading-[1] font-black uppercase tracking-tight text-balance">
          {shared.buyersTitle}
        </h2>
        <Link
          href={planPath(language)}
          className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-white/80 transition-colors duration-200 hover:text-white"
        >
          {shared.comparePlans}
          <IconArrowRight className="size-4 text-[#ff8a1f] transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
      <div className="mt-8 flex flex-col gap-8">
        {AUDIENCES.map((audience) => (
          <div key={audience}>
            <h3 className="text-sm font-bold tracking-[0.16em] text-white/60 uppercase">{t.plans.audience[audience]}</h3>
            <ul className="mt-3 grid gap-4 lg:grid-cols-3">
              {PLANS[audience].map((plan) => {
                const tier = t.plans.tiers[plan.key];
                const fit = fits[audience].plan === plan.key ? fits[audience] : null;
                return (
                  <li key={plan.key} className={cn(fit && "max-lg:order-first")}>
                    <Link
                      href={`${pricingPath(language)}?for=${audience}`}
                      aria-label={fit ? `${tier.name}: ${shared.bestFitFor.replace("{kind}", kind)}` : undefined}
                      className={cn(
                        ACCOUNT_CARD,
                        "group relative flex h-full cursor-pointer flex-col p-6 transition-[border-color,box-shadow,opacity] duration-300 ease-out lg:p-7",
                        fit
                          ? "border-[#ff8a1f]/70 shadow-[0_24px_60px_-28px_rgba(255,138,31,0.55)] hover:border-[#ff8a1f] hover:shadow-[0_0_0_1px_rgba(255,138,31,0.5),0_28px_70px_-26px_rgba(255,138,31,0.75)]"
                          : "opacity-75 hover:border-[#ff7a1a]/60 hover:opacity-100 hover:shadow-[0_0_0_1px_rgba(255,122,26,0.35),0_30px_60px_-28px_rgba(255,106,20,0.4)]"
                      )}
                    >
                      {fit ? (
                        <span className="mb-4 inline-flex items-center gap-1.5 self-start rounded-full bg-[#ff8a1f] px-3 py-1 text-xs font-bold tracking-wide text-black uppercase">
                          <IconStarFilled className="size-3.5" aria-hidden />
                          {shared.bestFit}
                        </span>
                      ) : null}
                      <span className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                        <span>
                          <span className={cn("block font-heading text-xl font-black uppercase", fit ? "text-[#ffb066]" : "text-white")}>{tier.name}</span>
                          <span className="mt-1 block text-sm text-white/70">
                            {shared.ofVideo.replace("{volume}", tier.volume).replace("{unit}", tier.volumeUnit)}
                          </span>
                        </span>
                        <span className="text-right">
                          <span className="block font-heading text-2xl font-black tabular-nums">{plan.price ? (plan.oneTime ? t.plans.from.replace("{price}", formatPrice(plan.price)) : formatPrice(plan.price)) : t.plans.customPrice}</span>
                          {plan.price ? (
                            <span className="block text-sm text-white/70">{plan.oneTime ? t.plans.oneTimeTag : t.plans.perMonth}</span>
                          ) : null}
                        </span>
                      </span>
                      <p className={cn("mt-5 border-t border-white/12 pt-4 text-[15px] leading-relaxed", fit ? "text-white/85" : "text-white/55")}>
                        {fit ? fit.why : tier.for}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
