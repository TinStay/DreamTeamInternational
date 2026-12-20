import type Stripe from "stripe";

/**
 * An invoice's total written out in words (the owner, 12-12-2026; "Словом" is a usual field on a Bulgarian invoice):
 * in English on an English invoice ("Amount in words: Two hundred twenty-three USD"), in Bulgarian on a Bulgarian one
 * and on the Bulgarian copy ("Словом: двеста двадесет и три евро"). Whole units in words, cents as digits. Stripe's
 * invoice has no free box for it, so it is a line of the footer, above the euro line.
 */
const EN_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function enBelowThousand(n: number): string {
  const parts: string[] = [];
  if (n >= 100) parts.push(`${EN_ONES[Math.floor(n / 100)]} hundred`);
  const rest = n % 100;
  if (rest >= 20) parts.push(rest % 10 ? `${EN_TENS[Math.floor(rest / 10)]}-${EN_ONES[rest % 10]}` : EN_TENS[Math.floor(rest / 10)]);
  else if (rest > 0 || n === 0) parts.push(EN_ONES[rest]);
  return parts.join(" ");
}

/** 1068 -> "one thousand sixty-eight" (whole numbers up to 999,999,999). */
export function numberInEnglish(n: number): string {
  if (n < 1000) return enBelowThousand(n);
  const parts: string[] = [];
  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;
  if (millions) parts.push(`${enBelowThousand(millions)} million`);
  if (thousands) parts.push(`${enBelowThousand(thousands)} thousand`);
  if (rest) parts.push(enBelowThousand(rest));
  return parts.join(" ");
}

type Gender = "m" | "f" | "n";
const BG_ONES = ["нула", "един", "два", "три", "четири", "пет", "шест", "седем", "осем", "девет"];
const BG_TEENS = ["десет", "единадесет", "дванадесет", "тринадесет", "четиринадесет", "петнадесет", "шестнадесет", "седемнадесет", "осемнадесет", "деветнадесет"];
const BG_TENS = ["", "", "двадесет", "тридесет", "четиридесет", "петдесет", "шестдесет", "седемдесет", "осемдесет", "деветдесет"];
const BG_HUNDREDS = ["", "сто", "двеста", "триста", "четиристотин", "петстотин", "шестстотин", "седемстотин", "осемстотин", "деветстотин"];

const bgOne = (digit: number, gender: Gender) => (digit === 1 ? { m: "един", f: "една", n: "едно" }[gender] : digit === 2 ? (gender === "m" ? "два" : "две") : BG_ONES[digit]);

/** The words of a number under a thousand, one per part ("сто", "двадесет", "пет") - the caller joins them. */
function bgTokens(n: number, gender: Gender): string[] {
  const tokens: string[] = [];
  if (n >= 100) tokens.push(BG_HUNDREDS[Math.floor(n / 100)]);
  const rest = n % 100;
  if (rest >= 20) {
    tokens.push(BG_TENS[Math.floor(rest / 10)]);
    if (rest % 10) tokens.push(bgOne(rest % 10, gender));
  } else if (rest >= 10) tokens.push(BG_TEENS[rest - 10]);
  else if (rest > 0) tokens.push(bgOne(rest, gender));
  return tokens;
}

/** Bulgarian puts "и" before the last part: "сто двадесет и пет", "хиляда и сто". */
const bgJoin = (tokens: string[]) => (tokens.length < 2 ? tokens.join("") : `${tokens.slice(0, -1).join(" ")} и ${tokens[tokens.length - 1]}`);

/** 1068 -> "хиляда шестдесет и осем" (whole numbers up to 999,999). The gender is the counted thing's. */
export function numberInBulgarian(n: number, gender: Gender = "m"): string {
  if (n === 0) return BG_ONES[0];
  const thousands = Math.floor(n / 1000);
  const tokens: string[] = [];
  if (thousands === 1) tokens.push("хиляда");
  else if (thousands > 1) tokens.push(`${bgJoin(bgTokens(thousands, "f"))} хиляди`);
  tokens.push(...bgTokens(n % 1000, gender));
  return bgJoin(tokens);
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Two hundred twenty-three USD", "Four hundred thirty EUR and 80 cents". */
export function amountInEnglish(minor: number, currency: string): string {
  const units = Math.floor(Math.abs(minor) / 100);
  const cents = Math.abs(minor) % 100;
  return `${capital(numberInEnglish(units))} ${currency.toUpperCase()}${cents ? ` and ${String(cents).padStart(2, "0")} cents` : ""}`;
}

/** "Хиляда шестдесет и осем евро", "Четиристотин и тридесет евро и 80 евроцента", "Триста осемдесет и девет щатски долара". */
export function amountInBulgarian(minor: number, currency: string): string {
  const units = Math.floor(Math.abs(minor) / 100);
  const cents = Math.abs(minor) % 100;
  const code = currency.toLowerCase();
  if (code === "eur") return `${capital(numberInBulgarian(units, "n"))} евро${cents ? ` и ${String(cents).padStart(2, "0")} евроцента` : ""}`;
  if (code === "usd") return `${capital(numberInBulgarian(units, "m"))} ${units === 1 ? "щатски долар" : "щатски долара"}${cents ? ` и ${String(cents).padStart(2, "0")} цента` : ""}`;
  return `${capital(numberInBulgarian(units, "m"))} ${currency.toUpperCase()}${cents ? ` и ${String(cents).padStart(2, "0")}/100` : ""}`;
}

/** The footer line, in the invoice's own language. */
export const amountWordsLine = (minor: number, currency: string, bulgarian: boolean) =>
  bulgarian ? `Словом: ${amountInBulgarian(minor, currency)}` : `Amount in words: ${amountInEnglish(minor, currency)}`;

/**
 * Adds the amount in words to a **draft** invoice's footer, once its lines and tax are on it (the total is final then).
 * Left alone: a finalized invoice, one that already carries it, a total over 999,999. Never throws.
 */
export async function addAmountInWords(stripe: Stripe, invoiceId: string): Promise<boolean> {
  try {
    const invoice = await stripe.invoices.retrieve(invoiceId, { expand: ["customer"] });
    if (invoice.metadata?.amount_words) return true;
    const total = invoice.total ?? 0;
    if (invoice.status !== "draft" || total <= 0 || total >= 100_000_000) return false;
    const customer = typeof invoice.customer === "object" && invoice.customer && !("deleted" in invoice.customer && invoice.customer.deleted) ? (invoice.customer as Stripe.Customer) : null;
    const line = amountWordsLine(total, invoice.currency, customer?.metadata?.invoice_profile === "bg");
    const footer = [invoice.footer ?? customer?.invoice_settings?.footer ?? "", line].filter(Boolean).join("\n");
    await stripe.invoices.update(invoiceId, { footer: footer.slice(0, 5000), metadata: { amount_words: "1" } });
    return true;
  } catch {
    return false;
  }
}
