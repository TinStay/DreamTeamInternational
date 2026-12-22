"use client";

import { IconCheck, IconX } from "@tabler/icons-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";

/**
 * "What we bring to the table" (the owner, 22-12-2026): why someone orders a video from us instead of learning to make
 * it - the learning curve and its obstacles on one side, the finished video on the other, row by row. Says plainly that
 * AI video can be learned; teaching it is not what we sell. On the home page (after "How it works") and on About, from
 * one set of words (`t.whyUs`). A real table to a screen reader (`dl` per row), two columns from `md`, stacked on phones.
 * Nothing moves with the scroll.
 */
export function WhyUsSection({ className }: { className?: string }) {
  const { t } = useLanguage();
  const w = t.whyUs;

  return (
    <section aria-labelledby="why-us-title" className={cn("text-white", className)}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{w.eyebrow}</p>
          <h2 id="why-us-title" className="mt-3 font-heading text-[clamp(30px,3.8vw,60px)] font-black uppercase leading-[0.95] tracking-[-0.01em] text-balance">
            {w.title1} <span className="text-section-accent">{w.title2}</span>
          </h2>
        </div>
        <p className="max-w-[62ch] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-white/70">{w.lead}</p>
      </div>

      <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[linear-gradient(160deg,#1c1d22_0%,#121316_60%)] shadow-[0_30px_70px_-40px_rgba(255,106,20,0.45)]">
        <div aria-hidden className="hidden grid-cols-[minmax(9rem,0.5fr)_1fr_1fr] border-b border-white/10 text-sm font-bold md:grid">
          <span />
          <span className="px-6 py-4 text-white/55">{w.alone}</span>
          <span className="bg-[#ff7a1a]/10 px-6 py-4 text-[#ffb066]">{w.withUs}</span>
        </div>
        {w.rows.map((row) => (
          <dl key={row.label} className="grid border-b border-white/[0.07] last:border-b-0 md:grid-cols-[minmax(9rem,0.5fr)_1fr_1fr]">
            <dt className="px-6 pt-5 font-heading text-base font-black uppercase leading-tight md:py-6">{row.label}</dt>
            <dd className="flex gap-3 px-6 pt-3 text-[15px] leading-relaxed text-white/60 md:py-6">
              <IconX className="mt-1 size-4 shrink-0 text-white/35" stroke={2.4} aria-hidden />
              <span>
                <span className="font-semibold text-white/75 md:sr-only">{w.alone}: </span>
                {row.alone}
              </span>
            </dd>
            <dd className="flex gap-3 px-6 pt-3 pb-5 text-[15px] leading-relaxed text-white/90 md:bg-[#ff7a1a]/10 md:py-6">
              <IconCheck className="mt-1 size-4 shrink-0 text-[#ff8a1f]" stroke={2.8} aria-hidden />
              <span>
                <span className="font-semibold text-[#ffb066] md:sr-only">{w.withUs}: </span>
                {row.withUs}
              </span>
            </dd>
          </dl>
        ))}
      </div>
      <p className="mt-5 max-w-[80ch] text-sm leading-relaxed text-white/55">{w.note}</p>
    </section>
  );
}
