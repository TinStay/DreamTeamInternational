/**
 * One language per invoice (the owner, 12-12-2026): an invoice to a client in Bulgaria is all in Bulgarian, an invoice
 * to anyone else all in English - and the Bulgarian copy the company keeps of an English invoice
 * (`lib/invoice-bg-copy.ts`) is all in Bulgarian too. The site writes its invoice lines and notes in English; these
 * turn the ones it writes into Bulgarian. A text they do not know (a line the team typed, a product renamed in Stripe)
 * is returned as it is.
 */
const KINDS: Record<string, string> = {
  "Earlier deadline": "По-ранен срок",
  "Extra revision": "Допълнителна редакция",
  "Project change": "Промяна по проект",
  "Longer video": "По-дълго видео",
  "Extra format": "Допълнителен формат",
};

/** An invoice line in Bulgarian. */
export function toBulgarianLine(line: string): string {
  // The first-order discount (`lib/discount.ts`) stands at the end of the line it was taken off.
  let m = line.match(/^(.+) - (\d+)% first order discount \(list price (.+)\)$/);
  if (m) return `${toBulgarianLine(m[1])} - отстъпка ${m[2]}% за първа поръчка (цена без отстъпка ${m[3]})`;
  m = line.match(/^(.+), (monthly|annual) plan - first (month|year) \((\d+) seconds of AI video\)$/);
  if (m) return `${m[1]}, ${m[2] === "annual" ? "годишен" : "месечен"} план - ${m[3] === "year" ? "първа година" : "първи месец"} (${m[4]} секунди AI видео)`;
  // "(20 seconds of AI video)"; invoices before 22-12-2026 say "(20 seconds) of AI video".
  m = line.match(/^(.+) \((\d+) seconds(?: of AI video\)|\) of AI video)$/);
  if (m) return `${m[1]} (${m[2]} секунди AI видео)`;
  m = line.match(/^Keplerbay - ([A-Za-z ]+?)(?: - "(.*)")?$/);
  if (m && KINDS[m[1]]) return `Keplerbay - ${KINDS[m[1]]}${m[2] !== undefined ? ` - „${m[2]}“` : ""}`;
  // A renewal's line, as Stripe writes it: "1 × Keplerbay - Local (at $990.00 / month)".
  m = line.match(/^(.*) \(at (.+) \/ (month|year)\)$/);
  if (m) return `${m[1]} (по ${m[2]} на ${m[3] === "year" ? "година" : "месец"})`;
  return line;
}

const MEMOS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Your video time is added to your account as soon as this invoice is paid\.$/, () => "Видео времето се добавя към профила Ви веднага щом тази фактура бъде платена."],
  [
    /^Your plan starts as soon as this invoice is paid\. It then renews every (month|year) by invoice at this price until you cancel, which you can do at any time from your account\.$/,
    (m) => `Планът Ви започва веднага щом тази фактура бъде платена. След това се подновява ${m[1] === "year" ? "всяка година" : "всеки месец"} с фактура на същата цена, докато не го прекратите - можете да го направите по всяко време от профила си.`,
  ],
  [
    /^Your plan starts as soon as this invoice is paid\. It then renews every (month|year) by invoice at the list price of (.+) before tax until you cancel, which you can do at any time from your account\.$/,
    (m) => `Планът Ви започва веднага щом тази фактура бъде платена. След това се подновява ${m[1] === "year" ? "всяка година" : "всеки месец"} с фактура на пълната цена от ${m[2]} без ДДС, докато не го прекратите - можете да го направите по всяко време от профила си.`,
  ],
  [/^Your request goes to our team as soon as this invoice is paid\.$/, () => "Заявката Ви отива при екипа ни веднага щом тази фактура бъде платена."],
];

/** The note above an invoice's lines in Bulgarian. */
export function toBulgarianMemo(memo: string): string {
  for (const [pattern, write] of MEMOS) {
    const m = memo.match(pattern);
    if (m) return write(m);
  }
  return memo;
}
