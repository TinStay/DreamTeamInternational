"use client";

import { useEffect, useState } from "react";
import { ACCOUNT_CARD } from "@/components/account-shell";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";

type Total = { year: number; totalEurCents: number; invoices: number; missingRate: number; limitEurCents: number };

const euro = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(cents / 100);

/**
 * The admin dashboard's watch on the 10,000 euro limit for sales to EU clients without a VAT number
 * (`lib/eu-threshold.ts`): this year's total, a bar, amber from 80% and red once it is passed. It only informs.
 */
export function EuThresholdCard({ className }: { className?: string }) {
  const { t } = useLanguage();
  const v = t.team.euThreshold;
  const [total, setTotal] = useState<Total | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/team/eu-threshold")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("failed"))))
      .then((json: Total) => {
        if (live) setTotal(json);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, []);

  const share = total ? total.totalEurCents / total.limitEurCents : 0;
  const tone = share >= 1 ? "over" : share >= 0.8 ? "near" : "ok";
  return (
    <section className={cn(ACCOUNT_CARD, "p-5", tone === "near" && "border-amber-300/35", tone === "over" && "border-red-400/45", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{v.title.replace("{year}", String(total?.year ?? new Date().getFullYear()))}</h2>
        <p className={cn("font-heading text-2xl font-black tabular-nums", tone === "over" ? "text-red-300" : tone === "near" ? "text-amber-200" : "text-white")}>
          {total ? v.amount.replace("{total}", euro(total.totalEurCents)).replace("{limit}", euro(total.limitEurCents)) : failed ? v.failed : v.loading}
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(share * 100))} aria-label={v.title.replace("{year}", "")}>
        <div className={cn("h-full rounded-full transition-[width] duration-500 ease-out", tone === "over" ? "bg-red-400" : tone === "near" ? "bg-amber-300" : "bg-primary")} style={{ width: `${Math.min(100, share * 100)}%` }} />
      </div>
      <p className="mt-3 text-sm text-white/55">
        {tone === "over" ? v.over : tone === "near" ? v.near : v.hint}
        {total ? ` ${v.count.replace("{n}", String(total.invoices))}` : ""}
        {total && total.missingRate > 0 ? ` ${v.missing.replace("{n}", String(total.missingRate))}` : ""}
      </p>
    </section>
  );
}
