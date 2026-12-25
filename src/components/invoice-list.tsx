"use client";

import { useState } from "react";
import { IconDownload, IconExternalLink } from "@tabler/icons-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDateDisplay } from "@/lib/dates";
import type { InvoiceSummary } from "@/lib/invoices";
import { cn } from "@/lib/utils";

/** An invoice amount to the cent (tax rarely comes out whole). */
export function formatMoney(cents: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
}

const LINK =
  "group inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-white/20 px-3 text-xs font-semibold text-white/80 transition-[transform,border-color,background-color,color] duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/70 hover:bg-white/10 hover:text-white";

/** Marks an open invoice paid once its bank transfer has arrived. Two clicks: it cannot be undone and adds the video time. */
function MarkPaid({ id, onPaid }: { id: string; onPaid: (invoice: InvoiceSummary) => void }) {
  const { t } = useLanguage();
  const v = t.account.invoices;
  const [state, setState] = useState<"idle" | "confirm" | "busy" | "failed">("idle");
  async function click() {
    if (state !== "confirm") return setState("confirm");
    setState("busy");
    const res = await fetch("/api/team/invoices/paid", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null);
    const json = (await res?.json().catch(() => null)) as { invoice?: InvoiceSummary } | null;
    if (res?.ok && json?.invoice) onPaid(json.invoice);
    else setState("failed");
  }
  return (
    <button type="button" disabled={state === "busy"} onClick={click} onBlur={() => setState((s) => (s === "confirm" ? "idle" : s))} className={cn(LINK, "whitespace-nowrap", state === "confirm" && "border-emerald-400/70 bg-emerald-400/15 text-emerald-200")}>
      {state === "confirm" ? v.markPaidConfirm : state === "busy" ? v.markPaidBusy : state === "failed" ? v.markPaidFailed : v.markPaid}
    </button>
  );
}

/**
 * A client's Stripe invoices, newest first - the number, date, total with its tax, the status (a due one shows its due
 * date and a Pay link), and links to Stripe's hosted page and the PDF. The account page and the team's client window
 * both show it.
 */
export function InvoiceList({ invoices, bulgarianCopy = false, onPaid }: { invoices: InvoiceSummary[]; /** The team's view: a client's bank transfer has arrived (`/api/team/invoices/paid`). */ onPaid?: (invoice: InvoiceSummary) => void; /** The team's view: a link to each invoice's Bulgarian copy (the company's record). */ bulgarianCopy?: boolean }) {
  const { t } = useLanguage();
  const v = t.account.invoices;
  if (invoices.length === 0) return <p className="mt-2 text-sm text-white/55">{v.empty}</p>;
  return (
    <div className="mt-4 overflow-x-auto">
      {/* On a phone each invoice is a block of its own - as a table its buttons were cut off at the screen's edge. */}
      <table className="w-full text-left text-sm max-sm:block sm:min-w-[36rem]">
        <thead className="max-sm:hidden">
          <tr className="border-b border-white/10 text-[11px] uppercase tracking-[0.14em] text-white/40">
            <th className="py-2 pr-4 font-semibold">{v.cols.number}</th>
            <th className="py-2 pr-4 font-semibold">{v.cols.date}</th>
            <th className="py-2 pr-4 font-semibold">{v.cols.amount}</th>
            <th className="py-2 pr-4 font-semibold">{v.cols.tax}</th>
            <th className="py-2 pr-4 font-semibold">{v.cols.status}</th>
            <th className="py-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-white/8 max-sm:block">
          {invoices.map((inv) => (
            <tr key={inv.id} className="max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-1 max-sm:py-4">
              <td className="py-3 pr-4 max-sm:py-0">
                <span className="font-semibold">{inv.number ?? "-"}</span>
                {inv.description ? <span className="block max-w-[28ch] truncate text-xs text-white/45">{inv.description}</span> : null}
              </td>
              <td className="py-3 pr-4 whitespace-nowrap text-white/60 max-sm:py-0 max-sm:pr-0 max-sm:text-right">{formatDateDisplay(inv.createdAt.slice(0, 10))}</td>
              <td className="py-3 pr-4 font-semibold tabular-nums max-sm:py-0">{formatMoney(inv.totalCents, inv.currency)}</td>
              <td className="py-3 pr-4 tabular-nums text-white/60 max-sm:hidden">{formatMoney(inv.taxCents, inv.currency)}</td>
              <td className="py-3 pr-4 max-sm:py-0 max-sm:pr-0 max-sm:text-right">
                <span className={cn(inv.status === "paid" ? "text-emerald-300" : inv.status === "open" ? "text-[#ffb066]" : "text-white/50")}>{v.status[inv.status] ?? inv.status}</span>
                {inv.status === "open" && inv.dueAt ? <span className="block text-xs text-white/45">{v.due.replace("{date}", formatDateDisplay(inv.dueAt.slice(0, 10)))}</span> : null}
              </td>
              <td className="py-3 max-sm:col-span-2 max-sm:pt-2 max-sm:pb-0">
                <span className="flex justify-end gap-2 max-sm:flex-wrap max-sm:justify-start">
                  {onPaid && inv.status === "open" ? <MarkPaid id={inv.id} onPaid={onPaid} /> : null}
                  {inv.hostedUrl ? (
                    <a href={inv.hostedUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {inv.status === "open" ? v.pay : v.view}
                      <IconExternalLink className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                    </a>
                  ) : null}
                  {bulgarianCopy && inv.status !== "draft" ? (
                    <a href={`/api/team/invoices/bg?id=${encodeURIComponent(inv.id)}`} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {v.bgCopy}
                    </a>
                  ) : null}
                  {inv.pdfUrl ? (
                    <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {v.pdf}
                      <IconDownload className="size-3.5 transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden />
                    </a>
                  ) : null}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
