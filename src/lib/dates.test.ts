import { describe, expect, it } from "vitest";

import { formatDateDisplay, formatMomentDate, formatMomentDateTime, INVOICE_TIME_ZONE, ISO_DATE_RE, momentDayIso, startOfDayInZone } from "./dates";

describe("formatDateDisplay", () => {
  it("converts ISO dates to the DD-MM-YYYY display format", () => {
    expect(formatDateDisplay("2026-09-05")).toBe("05-09-2026");
    expect(formatDateDisplay("2026-12-31")).toBe("31-12-2026");
  });

  it("passes non-ISO input through unchanged", () => {
    expect(formatDateDisplay("")).toBe("");
    expect(formatDateDisplay("05-09-2026")).toBe("05-09-2026");
  });
});

describe("ISO_DATE_RE", () => {
  it("anchors the whole string", () => {
    expect(ISO_DATE_RE.test("2026-09-05")).toBe(true);
    expect(ISO_DATE_RE.test("x2026-09-05")).toBe(false);
    expect(ISO_DATE_RE.test("2026-09-05x")).toBe(false);
  });
});

describe("formatMomentDate", () => {
  // Half past midnight in Sofia on 30-12, which is still 29-12 in UTC and in Texas.
  const moment = "2026-12-29T22:30:00.000Z";

  it("names the day the moment had in the zone asked for", () => {
    expect(formatMomentDate(moment, "Europe/Sofia")).toBe("30-12-2026");
    expect(formatMomentDate(moment, "America/Chicago")).toBe("29-12-2026");
    expect(formatMomentDate(moment, "Etc/UTC")).toBe("29-12-2026");
    // 7 pm in Texas is already the next day in UTC.
    expect(formatMomentDate("2026-12-30T01:00:00Z", "America/Chicago")).toBe("29-12-2026");
  });

  it("dates an invoice in Sofia, where the seller is", () => {
    expect(INVOICE_TIME_ZONE).toBe("Europe/Sofia");
    // Half past midnight on 1 January in Sofia: the new day, month and year - UTC still says 31 December.
    expect(formatMomentDate("2026-12-31T22:30:00Z")).toBe("01-01-2027");
    expect(formatMomentDate(new Date(Date.UTC(2026, 5, 30, 21, 30)))).toBe("01-07-2026");
  });

  it("knows when a day starts in a zone, summer and winter", () => {
    expect(startOfDayInZone(2027, 1, 1, "Europe/Sofia").toISOString()).toBe("2026-12-31T22:00:00.000Z");
    expect(startOfDayInZone(2026, 7, 1, "Europe/Sofia").toISOString()).toBe("2026-06-30T21:00:00.000Z");
    expect(startOfDayInZone(2027, 1, 1, "Etc/UTC").toISOString()).toBe("2027-01-01T00:00:00.000Z");
    expect(startOfDayInZone(2027, 1, 1, "America/Chicago").toISOString()).toBe("2027-01-01T06:00:00.000Z");
  });

  it("dates an invoice in the invoice's own zone by default", () => {
    expect(formatMomentDate(moment)).toBe(formatMomentDate(moment, INVOICE_TIME_ZONE));
    expect(formatMomentDate(new Date(1798583400 * 1000))).toBe(formatMomentDate(new Date(1798583400 * 1000), INVOICE_TIME_ZONE));
  });

  it("leaves a plain calendar date alone, whatever the zone", () => {
    expect(formatMomentDate("2027-01-12", "America/Los_Angeles")).toBe("12-01-2027");
    expect(formatMomentDate("2027-01-12", "Asia/Tokyo")).toBe("12-01-2027");
  });

  it("falls back to the stored text for something it cannot read", () => {
    expect(formatMomentDate("not a date")).toBe("not a date");
    expect(formatMomentDate(null)).toBe("");
  });

  it("gives a date field the day of the same clock", () => {
    expect(momentDayIso(moment, "Europe/Sofia")).toBe("2026-12-30");
    expect(momentDayIso("2027-01-12", "Asia/Tokyo")).toBe("2027-01-12");
  });

  it("gives the hour on the same clock", () => {
    expect(formatMomentDateTime(moment, "Europe/Sofia")).toBe("30-12-2026 · 00:30");
    expect(formatMomentDateTime(moment, "America/Chicago")).toBe("29-12-2026 · 16:30");
  });
});
