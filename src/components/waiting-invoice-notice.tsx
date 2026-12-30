"use client";

import { IconHourglassFilled } from "@tabler/icons-react";
import { formatVideoTime } from "@/lib/account-info";
import { useLanguage } from "@/lib/i18n/language-context";
import { useViewerDate } from "@/lib/use-viewer-date";
import type { WaitingOrder } from "@/lib/waiting-orders";
import { cn } from "@/lib/utils";

/**
 * "Your invoice is waiting for payment": shown to a client on Your Projects while an order's invoice is out
 * (`lib/waiting-orders.ts`). It says what was ordered and when, and where the invoice is - the invoice itself lives in
 * the email, never on the site. Nothing when there is none.
 */
export function WaitingInvoiceNotice({ orders, className }: { orders: WaitingOrder[] | null; className?: string }) {
  const { t } = useLanguage();
  const w = t.account.projectsPage.waiting;
  const viewer = useViewerDate();
  const order = orders?.[0];
  if (!order) return null;
  const name = (t.plans.tiers as Record<string, { name: string }>)[order.planKey]?.name ?? order.planKey;
  const what = order.oneTime ? `${name} (${formatVideoTime(order.seconds)})` : name;
  const more = (orders?.length ?? 0) - 1;
  return (
    <section role="status" className={cn("flex items-start gap-4 rounded-2xl border border-[#ff8a1f]/35 bg-[#ff7a1a]/[0.08] p-4 sm:p-5", className)}>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ff7a1a]/15 text-[#ff8a1f]">
        <IconHourglassFilled className="size-6" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="font-semibold text-white">
          {w.title}
          {more > 0 ? <span className="ml-2 text-sm font-normal text-white/50">{w.more.replace("{n}", String(more))}</span> : null}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-white/70">{(order.oneTime ? w.pack : w.plan).replace("{what}", what).replace("{date}", viewer.date(order.createdAt))}</p>
      </div>
    </section>
  );
}
