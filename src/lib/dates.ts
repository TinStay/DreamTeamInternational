/** Site-wide date display format is DD-MM-YYYY (see PROJECT_GUIDE "Dates"). */

export const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** yyyy-mm-dd → DD-MM-YYYY; non-ISO input passes through unchanged. */
export function formatDateDisplay(iso: string): string {
  const m = ISO_DATE_RE.exec(iso);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : iso;
}

/**
 * The time zone invoices are dated in: **Sofia**, where the seller is (the owner, 30-12-2026; UTC before). An invoice
 * written at half past midnight in Sofia belongs to that day - and to that month and that tax period - while UTC still
 * names the day before. Everything we print about an invoice or a plan's period uses it: the order window, our emails,
 * the team's list, the Bulgarian copy, the year of the EU sales threshold. **The Stripe account's own time zone must be
 * the same** (Stripe, Settings, Business, Account details, Time zone): Stripe dates the invoice's PDF itself, and with
 * another zone there an email and the PDF attached to it name different days around midnight. Change the two together.
 */
export const INVOICE_TIME_ZONE = "Europe/Sofia";

/** The reader's own clock - only in the browser, after hydration (`useViewerDate`): the server does not know it. */
export const VIEWER_TIME_ZONE = "viewer";

const zoned = (zone: string, withTime: boolean) =>
  new Intl.DateTimeFormat("en-GB", {
    ...(zone === VIEWER_TIME_ZONE ? {} : { timeZone: zone }),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const } : {}),
  });

function momentParts(value: string | Date | null | undefined, zone: string, withTime: boolean): Record<string, string> | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return Object.fromEntries(zoned(zone, withTime).formatToParts(d).map((p) => [p.type, p.value]));
  } catch {
    return null;
  }
}

/**
 * A **moment** (a stored timestamp) as DD-MM-YYYY on the day it was in `zone`. Cutting the day out of the stored text
 * gave the UTC day: a film approved at half past midnight in Sofia read "approved yesterday", and one approved at 7 pm
 * in Texas "tomorrow" (found 30-12-2026). A plain calendar date ("2027-01-12" - a deadline) has no zone and is shown as
 * it is.
 */
export function formatMomentDate(value: string | Date | null | undefined, zone: string = INVOICE_TIME_ZONE): string {
  if (typeof value === "string" && ISO_DATE_RE.test(value)) return formatDateDisplay(value);
  const p = momentParts(value, zone, false);
  if (p) return `${p.day}-${p.month}-${p.year}`;
  return typeof value === "string" ? formatDateDisplay(value.slice(0, 10)) : "";
}

/** The same moment with its hour: "30-12-2026 · 00:42". */
export function formatMomentDateTime(value: string | Date | null | undefined, zone: string = INVOICE_TIME_ZONE): string {
  const p = momentParts(value, zone, true);
  if (p) return `${p.day}-${p.month}-${p.year} · ${p.hour}:${p.minute}`;
  return typeof value === "string" ? `${formatDateDisplay(value.slice(0, 10))} · ${value.slice(11, 16)}` : "";
}

/** The day a moment had in `zone`, as yyyy-mm-dd (a date field's value); a plain calendar date comes back as it is. */
export function momentDayIso(value: string | Date | null | undefined, zone: string = INVOICE_TIME_ZONE): string {
  if (typeof value === "string" && ISO_DATE_RE.test(value)) return value;
  const p = momentParts(value, zone, false);
  if (p) return `${p.year}-${p.month}-${p.day}`;
  return typeof value === "string" ? value.slice(0, 10) : "";
}

/**
 * The moment a calendar day starts in `zone`, as a Date: midnight in Sofia on 1 January is 22:00 UTC the evening before.
 * (The zone's offset is read at a first guess and once more at the answer, which settles the days the clocks change.)
 */
export function startOfDayInZone(year: number, month: number, day: number, zone: string = INVOICE_TIME_ZONE): Date {
  const wanted = Date.UTC(year, month - 1, day);
  const offsetAt = (at: number) => {
    const p = momentParts(new Date(at), zone, true);
    if (!p) return 0;
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(at / 60_000) * 60_000;
  };
  const first = wanted - offsetAt(wanted);
  return new Date(wanted - offsetAt(first));
}

/** Today as yyyy-mm-dd in `zone` - to compare with a calendar date (is this deadline past?). */
export function todayIso(zone: string = INVOICE_TIME_ZONE): string {
  const p = momentParts(new Date(), zone, false);
  return p ? `${p.year}-${p.month}-${p.day}` : new Date().toISOString().slice(0, 10);
}
