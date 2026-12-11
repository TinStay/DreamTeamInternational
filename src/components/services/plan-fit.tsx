"use client";

import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { ACCOUNT_CARD } from "@/components/account-shell";
import type { VideoTypeCopy } from "@/content/video-types/en";
import { useLanguage } from "@/lib/i18n/language-context";
import { AUDIENCES, PLANS, formatPrice } from "@/lib/pricing";
import { planPath, pricingPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Who orders a kind of video and the plan that fits them: the buyer, the plan, its price and volume, a link to that plan's price list. */
export function PlanFit({ buyers, className }: { buyers: VideoTypeCopy["buyers"]; className?: string }) {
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
      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        {buyers.map((buyer) => {
          const audience = AUDIENCES.find((candidate) => PLANS[candidate].some((plan) => plan.key === buyer.plan))!;
          const plan = PLANS[audience].find((candidate) => candidate.key === buyer.plan)!;
          const tier = t.plans.tiers[buyer.plan];
          return (
            <li key={buyer.plan}>
              <Link
                href={`${pricingPath(language)}?for=${audience}`}
                className={cn(
                  ACCOUNT_CARD,
                  "group flex h-full cursor-pointer flex-col p-6 transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-white/30 lg:p-7"
                )}
              >
                <h3 className="text-xl leading-snug font-bold text-balance">{buyer.who}</h3>
                <p className="mt-3 mb-6 text-[15px] leading-relaxed text-white/70">{buyer.text}</p>
                <span className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-t border-white/12 pt-5">
                  <span>
                    <span className="block text-sm font-semibold text-[#ffb066]">{tier.name}</span>
                    <span className="mt-1 block text-sm text-white/70">
                      {shared.ofVideo.replace("{volume}", tier.volume).replace("{unit}", tier.volumeUnit)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-heading text-2xl font-black tabular-nums">{plan.price ? formatPrice(plan.price) : t.plans.customPrice}</span>
                    {plan.price ? <span className="block text-sm text-white/70">{t.plans.perMonth}</span> : null}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
