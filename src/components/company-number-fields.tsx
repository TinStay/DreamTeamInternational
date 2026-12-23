"use client";

import { useLanguage } from "@/lib/i18n/language-context";
import { EU_COUNTRIES } from "@/lib/invoice-profiles";
import { cn } from "@/lib/utils";

/**
 * A company's two numbers, the same in the order window and on the account page: the **company number**, asked of every
 * company, and the **VAT number**, shown in EU countries only and always optional. The line under them says what the VAT
 * will be (`lib/company-details.ts`). Two cells of the caller's two-column grid.
 */
export function CompanyNumberFields({
  country,
  number,
  vat,
  onNumber,
  onVat,
  fieldClassName,
  labelClassName,
}: {
  country: string;
  number: string;
  vat: string;
  onNumber: (value: string) => void;
  onVat: (value: string) => void;
  fieldClassName: string;
  labelClassName: string;
}) {
  const { t } = useLanguage();
  const c = t.companyNumbers;
  const inEu = EU_COUNTRIES.has(country);
  const hint = !country ? null : country === "BG" ? c.bg : !inEu ? c.abroad : vat.trim() ? c.euWithVat : c.euWithoutVat;
  // The same characters the server takes.
  const allowed = { pattern: "[A-Za-z0-9 .\\-\\/]+", title: c.format, minLength: 3, maxLength: 40 };

  return (
    <>
      <label className={cn(!inEu && "sm:col-span-2")}>
        <span className={labelClassName}>{c.number}</span>
        <input className={fieldClassName} value={number} onChange={(e) => onNumber(e.target.value)} required placeholder={(c.examples as Record<string, string>)[country] ?? ""} {...allowed} />
      </label>
      {inEu ? (
        <label>
          <span className={labelClassName}>{`${c.vat} (${c.optional})`}</span>
          <input className={fieldClassName} value={vat} onChange={(e) => onVat(e.target.value)} placeholder={`${country === "GR" ? "EL" : country}…`} {...allowed} />
        </label>
      ) : null}
      {hint ? <p className="-mt-1 text-xs leading-relaxed text-white/50 sm:col-span-2">{hint}</p> : null}
    </>
  );
}
