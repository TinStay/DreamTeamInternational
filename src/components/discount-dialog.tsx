"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconCheck, IconCopy, IconX } from "@tabler/icons-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/lib/i18n/language-context";
import { LAUNCH_DISCOUNT, onOpenDiscount, rememberDiscount } from "@/lib/discount";
import { planPath } from "@/lib/routes";

/**
 * The launch discount's window: the code, a Copy button and the way to the plans. Opened by the announcement bar and the
 * About page (`openDiscount()`). Opening it remembers the code in this browser, so the order window has it filled in.
 */
export function DiscountDialog() {
  const { t, language } = useLanguage();
  const d = t.promo.dialog;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(
    () =>
      onOpenDiscount(() => {
        rememberDiscount();
        setCopied(false);
        setOpen(true);
      }),
    [],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(LAUNCH_DISCOUNT.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* the code is on screen, and selectable */
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] w-[min(94vw,30rem)] max-w-none gap-0 overflow-y-auto rounded-3xl border border-white/10 bg-[linear-gradient(170deg,#12231a_0%,#141518_50%)] p-6 text-center text-[#f4f4f5] ring-0 sm:max-w-none sm:p-8"
      >
        <button
          type="button"
          aria-label={d.close}
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 transition-[transform,background-color] duration-200 ease-out hover:scale-105 hover:bg-black/70"
        >
          <IconX className="size-[18px]" aria-hidden />
        </button>
        <span className="mx-auto mt-6 rounded-full border border-[#22c55e]/45 bg-[#22c55e]/10 px-4 py-1 text-xl font-extrabold text-[#4ade80] sm:mt-2">{t.promo.badge}</span>
        <DialogTitle className="mt-4 font-heading text-[clamp(1.5rem,6vw,1.875rem)] font-black uppercase leading-[1.05]">{d.title}</DialogTitle>
        <DialogDescription className="mt-3 text-[15px] leading-relaxed text-white/70">{d.text}</DialogDescription>
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-dashed border-[#22c55e]/50 bg-black/30 p-2 pl-5">
          <span className="flex-1 select-all text-left font-heading text-2xl font-black tracking-[0.08em]">{LAUNCH_DISCOUNT.code}</span>
          <button
            type="button"
            onClick={() => void copy()}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-4 text-sm font-semibold transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-white/[0.12]"
          >
            {copied ? <IconCheck className="size-4 text-[#4ade80]" aria-hidden /> : <IconCopy className="size-4" aria-hidden />}
            <span aria-live="polite">{copied ? d.copied : d.copy}</span>
          </button>
        </div>
        <Link
          href={planPath(language)}
          onClick={() => setOpen(false)}
          className="group mt-5 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_45%,#ffb066_100%)] px-7 text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,1)]"
        >
          {d.cta}
          <IconArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
        </Link>
        <p className="mt-4 text-xs leading-relaxed text-white/50">{d.note}</p>
      </DialogContent>
    </Dialog>
  );
}
