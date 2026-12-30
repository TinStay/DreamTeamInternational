import { formatMomentDate } from "@/lib/dates";
import type Stripe from "stripe";
import { BRAND_NAME, LEGAL_NAME_BG, LEGAL_UIC, LEGAL_VAT } from "@/lib/brand";
import { EU_COUNTRIES, invoicePayBy } from "@/lib/invoice-profiles";
import { toBulgarianLine } from "@/lib/invoice-language";
import { amountInBulgarian } from "@/lib/amount-in-words";
import { eurShares, withoutEurBracket } from "@/lib/eur-equivalent";

/**
 * The Bulgarian copy of an invoice (the owner, 12-12-2026): a client outside Bulgaria gets the invoice in English, and
 * the company keeps the same invoice in Bulgarian for its records and its accountant - the same number, date, lines and
 * amounts, nothing recalculated. It is a printable page (`/api/team/invoices/bg?id=`, the team only), saved as a PDF
 * from the browser. The amounts come from the Stripe invoice; the euro figures of an invoice in another currency from
 * the metadata the euro line wrote (`lib/eur-equivalent.ts`) - and on such an invoice the euro amount stands in brackets
 * beside every amount, "389,00 USD (359,52 EUR)". The wording is ours - the accountant has to confirm it.
 */
const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const date = (unix: number | null | undefined) => {
  if (!unix) return "-";
  // The same day as on the invoice itself (`INVOICE_TIME_ZONE`).
  return formatMomentDate(new Date(unix * 1000));
};
const amount = (minor: number, currency: string) => `${(minor / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ${currency.toUpperCase()}`;

const countryBg = (code: string | null | undefined) => {
  if (!code) return "";
  try {
    return new Intl.DisplayNames(["bg"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

const STATUS: Record<string, string> = { draft: "Чернова", open: "Неплатена", paid: "Платена", void: "Анулирана", uncollectible: "Несъбираема" };

/** Why an invoice carries no VAT, in Bulgarian - from the client's country and whether they are a company. */
export function vatBasisBg(country: string | null | undefined, company: boolean, taxMinor: number): string {
  if (taxMinor > 0) return "ДДС 20%";
  const code = (country ?? "").toUpperCase();
  if (code === "BG") return "ДДС 20%";
  if (company) return EU_COUNTRIES.has(code) ? "Без ДДС - чл. 21, ал. 2 от ЗДДС (обратно начисляване)" : "Без ДДС - чл. 21, ал. 2 от ЗДДС";
  return EU_COUNTRIES.has(code) ? "ДДС 20%" : "Без ДДС - чл. 21, ал. 6 от ЗДДС";
}

/** The whole page: a complete HTML document, A4, with a Print button that does not print. */
export function bulgarianInvoiceHtml(invoice: Stripe.Invoice): string {
  const customer = typeof invoice.customer === "object" && invoice.customer && !("deleted" in invoice.customer && invoice.customer.deleted) ? (invoice.customer as Stripe.Customer) : null;
  const currency = invoice.currency;
  const total = invoice.total ?? 0;
  const base = invoice.total_excluding_tax ?? invoice.subtotal ?? total;
  const vat = Math.max(0, total - base);
  const address = invoice.customer_address ?? customer?.address ?? null;
  const country = customer?.metadata?.company_country || address?.country || null;
  const taxIds = (invoice.customer_tax_ids ?? []).map((id) => id.value).filter(Boolean) as string[];
  const companyNumber = customer?.metadata?.company_number ?? "";
  const company = taxIds.length > 0 || Boolean(companyNumber) || customer?.tax_exempt === "reverse";
  const m = invoice.metadata ?? {};
  const eur =
    currency !== "eur" && m.eur_rate
      ? `<p class="eur">Равностойност в евро (чл. 26 ЗДДС): данъчна основа ${amount(Number(m.eur_tax_base ?? 0), "eur")} · ДДС ${amount(Number(m.eur_vat ?? 0), "eur")} · курс на ЕЦБ от ${esc((m.eur_rate_date ?? "").split("-").reverse().join("-"))}: 1 EUR = ${esc(String(m.eur_rate).replace(".", ","))} ${currency.toUpperCase()}</p>`
      : "";
  // The euro amount in brackets beside each amount of an invoice in another currency.
  const inEur = currency !== "eur" && Number(m.eur_rate) > 0;
  const eurBase = Number(m.eur_tax_base ?? 0);
  const eurVat = Number(m.eur_vat ?? 0);
  const both = (minor: number, eurCents: number) => (inEur ? `${amount(minor, currency)} (${amount(eurCents, "eur")})` : amount(minor, currency));
  const lineData = invoice.lines?.data ?? [];
  const shares = inEur ? eurShares(lineData.map((line) => line.amount), Number(m.eur_rate), eurBase) : [];
  // чл. 114, ал. 1, т. 11 ЗДДС: the price of one, before VAT.
  const unitPrice = (lineMinor: number, quantity: number | null, eurCents: number) => both(lineMinor / (quantity || 1), eurCents / (quantity || 1));
  // Stripe lists the lines last-added first, and prints them first-added first.
  const lines = lineData
    .map((line, i) => ({ line, share: shares[i] ?? 0 }))
    .reverse()
    .map(({ line, share }, i) => `<tr><td>${i + 1}</td><td>${esc(toBulgarianLine(withoutEurBracket(line.description ?? "Услуга")))}</td><td class="n">${line.quantity ?? 1}</td><td class="n">${unitPrice(line.amount, line.quantity, share)}</td><td class="n">${both(line.amount, share)}</td></tr>`)
    .join("");
  const addressLine = [address?.line1, address?.line2, address?.postal_code, address?.city, address?.state, countryBg(address?.country)].filter(Boolean).join(", ");
  const ids = [...(companyNumber ? [`Фирмен № ${companyNumber}`] : []), ...taxIds.map((v) => `ДДС № ${v}`)].join(" · ");

  return `<!doctype html>
<html lang="bg">
<head>
<meta charset="utf-8">
<title>Фактура ${esc(invoice.number ?? "")} - копие на български</title>
<style>
  @page { size: A4; margin: 18mm; }
  * { box-sizing: border-box; }
  body { font: 13px/1.5 -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #111; margin: 0; padding: 24px; }
  .sheet { max-width: 720px; margin: 0 auto; }
  h1 { font-size: 26px; margin: 0 0 2px; letter-spacing: .02em; }
  .note { color: #555; font-size: 12px; margin: 0 0 22px; }
  .meta, .parties { display: flex; gap: 32px; margin-bottom: 22px; }
  .meta div, .parties div { flex: 1; }
  .label { font-size: 10.5px; text-transform: uppercase; letter-spacing: .08em; color: #777; margin-bottom: 3px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { text-align: left; font-size: 10.5px; text-transform: uppercase; letter-spacing: .08em; color: #777; border-bottom: 1px solid #111; padding: 6px 4px; }
  td { border-bottom: 1px solid #ddd; padding: 8px 4px; vertical-align: top; }
  .n { text-align: right; white-space: nowrap; }
  .totals { margin-left: auto; width: 400px; }
  .totals td { border: 0; padding: 4px; }
  .totals tr:last-child td { border-top: 1px solid #111; font-weight: 700; font-size: 15px; padding-top: 8px; }
  .words { margin: 14px 0 0; padding: 10px 12px; border: 1px solid #ddd; border-radius: 6px; }
  .words .label { display: block; margin-bottom: 2px; }
  .eur, .basis { font-size: 12px; margin: 10px 0 0; }
  .foot { margin-top: 28px; padding-top: 12px; border-top: 1px solid #ddd; font-size: 11.5px; color: #555; }
  .print { position: fixed; top: 16px; right: 16px; padding: 8px 16px; border: 0; border-radius: 999px; background: #111; color: #fff; font: inherit; cursor: pointer; }
  @media print { .print { display: none; } body { padding: 0; } }
</style>
</head>
<body>
<button class="print" onclick="window.print()">Печат / PDF</button>
<div class="sheet">
  <h1>ФАКТУРА</h1>
  <p class="note">Копие на български език на фактура № ${esc(invoice.number ?? "-")}. Оригиналът е издаден на клиента на английски език.</p>
  <div class="meta">
    <div><div class="label">Номер</div>${esc(invoice.number ?? "-")}</div>
    <div><div class="label">Дата на издаване</div>${date(invoice.status_transitions?.finalized_at ?? invoice.created)}</div>
    <div><div class="label">Дата на данъчно събитие</div>${date(invoice.status_transitions?.finalized_at ?? invoice.created)}</div>
    <div><div class="label">Падеж</div>${date(invoice.due_date)}</div>
    <div><div class="label">Статус</div>${STATUS[invoice.status ?? "draft"] ?? esc(String(invoice.status))}</div>
  </div>
  <div class="parties">
    <div>
      <div class="label">Доставчик</div>
      <strong>${LEGAL_NAME_BG}</strong><br>
      Търговско име: ${BRAND_NAME}<br>
      ЕИК ${LEGAL_UIC} · ДДС № ${LEGAL_VAT}<br>
      ул. „Николай Коперник“ № 27-29, ет. 2, офис 17, ж.к. „Гео Милев“, 1574 София, България<br>
      МОЛ: Стоян Янчев Янчев
    </div>
    <div>
      <div class="label">Получател</div>
      <strong>${esc(invoice.customer_name ?? customer?.name ?? "-")}</strong><br>
      ${ids ? `${esc(ids)}<br>` : ""}
      ${esc(addressLine || "-")}<br>
      ${esc(invoice.customer_email ?? customer?.email ?? "")}
    </div>
  </div>
  <table>
    <thead><tr><th>№</th><th>Описание</th><th class="n">Кол.</th><th class="n">Ед. цена без ДДС</th><th class="n">Стойност</th></tr></thead>
    <tbody>${lines}</tbody>
  </table>
  <table class="totals">
    <tr><td>Данъчна основа</td><td class="n">${both(base, eurBase)}</td></tr>
    <tr><td>ДДС</td><td class="n">${both(vat, eurVat)}</td></tr>
    <tr><td>Сума за плащане</td><td class="n">${both(total, eurBase + eurVat)}</td></tr>
  </table>
  <p class="words"><span class="label">Словом</span><strong>${esc(amountInBulgarian(total, currency))}</strong></p>
  <p class="basis">Основание: ${esc(vatBasisBg(country, company, vat))}</p>
  ${eur}
  <p class="basis">Начин на плащане: ${invoicePayBy() === "bank" ? "по банков път." : "по линка в изпратената на клиента фактура."}</p>
  <div class="foot">ДТ Ей Ай ООД · ЕИК ${LEGAL_UIC} · ДДС № ${LEGAL_VAT} · 1574 София · hq@keplerbay.com</div>
</div>
</body>
</html>`;
}
