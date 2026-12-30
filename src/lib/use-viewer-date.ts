"use client";

import { useMemo } from "react";
import { formatMomentDate, formatMomentDateTime, INVOICE_TIME_ZONE, momentDayIso, todayIso, VIEWER_TIME_ZONE } from "@/lib/dates";
import { useHydrated } from "@/lib/use-media-query";

/**
 * Dates of things that **happened** (approved on, sent on, a comment's time, last activity), on the reader's own clock.
 * The server does not know that clock, so its HTML and the hydrating render name the day in Sofia (`INVOICE_TIME_ZONE`)
 * and the first render after hydration the reader's - the same step `useMediaQuery` takes, and no hydration mismatch. Dates about an invoice or a
 * plan's period are not for this hook: they follow the invoice's own zone (`INVOICE_TIME_ZONE`).
 */
export function useViewerDate() {
  const hydrated = useHydrated();
  return useMemo(() => {
    const zone = hydrated ? VIEWER_TIME_ZONE : INVOICE_TIME_ZONE;
    return {
      date: (value: string | null | undefined) => formatMomentDate(value, zone),
      dateTime: (value: string | null | undefined) => formatMomentDateTime(value, zone),
      /** yyyy-mm-dd, for a date field. */
      day: (value: string | null | undefined) => momentDayIso(value, zone),
      today: () => todayIso(zone),
    };
  }, [hydrated]);
}
