"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { IconMailFilled, IconX } from "@tabler/icons-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CompanyNumberFields } from "@/components/company-number-fields";
import { PlanetLoader } from "@/components/ui/planet-loader";
import { formatMoney } from "@/components/invoice-list";
import { useLanguage } from "@/lib/i18n/language-context";
import { countryOptions } from "@/lib/countries";
import { EU_COUNTRIES } from "@/lib/invoice-profiles";
import { LAUNCH_DISCOUNT, discountPercent, rememberedDiscount } from "@/lib/discount";
import { formatMomentDate } from "@/lib/dates";
import { refundsPath, termsPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The billing details an order's invoice is addressed to (`lib/billing-details.ts`). */
export type OrderDetails = { name: string; address: { line1: string; city: string; state?: string; postal_code: string; country: string }; company?: { number: string; vat?: string } | null };
/** The invoice that went out, as the order routes return it. */
export type SentInvoice = { number: string | null; email: string; totalCents: number; currency: string; dueAt: string | null };
export type OrderResult = { invoice?: SentInvoice; error?: string };

const FIELD =
  "h-11 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 text-[15px] text-white placeholder:text-white/35 outline-none transition-[border-color,background-color] duration-200 focus:border-[#ff8a1f]/70 focus:bg-white/[0.06]";
const LABEL = "mb-1.5 block text-[13px] font-semibold text-white/70";
const PILL =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-6 text-sm font-bold transition-[transform,box-shadow,background-color,filter] duration-200 ease-out hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0";

type Form = { name: string; companyNumber: string; companyVat: string; line1: string; city: string; state: string; postal_code: string; country: string };
const EMPTY: Form = { name: "", companyNumber: "", companyVat: "", line1: "", city: "", state: "", postal_code: "", country: "" };

/**
 * The order window of the **invoice flow** (`purchaseFlow()`, `lib/stripe.ts`): nothing is paid on the site - the client
 * confirms what they are ordering and who the invoice is for (name and billing address, filled in from what Stripe
 * already holds; a company saved on the account keeps its own name), and Stripe emails them the invoice. The second
 * screen says where it went and what happens once it is paid. Used by `/pricing` (packs and plans) and by a project's
 * paid change requests; `submit` is the caller's request to its own route.
 */
export function InvoiceOrderDialog({
  open,
  onOpenChange,
  title,
  price,
  renewal,
  afterPaid,
  discountable = false,
  submit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What is being ordered, e.g. "Creator - monthly plan". */
  title: string;
  /** Its price before tax, e.g. "$389.00 / month" - or a function of the billing country picked in the window (euro in the EU). */
  price: string | ((country: string, percentOff?: number) => string);
  /** The renewal sentence of a plan (subscriptions only); a function when it depends on the country and the discount. */
  renewal?: string | null | ((country: string, percentOff: number) => string);
  /** Shows the discount code's field (`lib/discount.ts`) - only for a client's first order. */
  discountable?: boolean;
  /** What happens once the invoice is paid. */
  afterPaid: string;
  /** `code`: the discount code applied, when there is one. */
  submit: (details: OrderDetails, code?: string) => Promise<OrderResult>;
}) {
  const { t, language } = useLanguage();
  const c = t.plans.invoiceOrder;
  const [form, setForm] = useState<Form>(EMPTY);
  const [email, setEmail] = useState("");
  // A company saved on the client in Stripe by the team, without a number: only the address is asked then.
  const [fixedCompany, setFixedCompany] = useState(false);
  const [asCompany, setAsCompany] = useState(false);
  const [payBy, setPayBy] = useState<"bank" | "link">("link");
  const [loaded, setLoaded] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The form comes back from the loader at its top, and the message stands at its foot: bring it into view.
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error && !sending) errorRef.current?.scrollIntoView({ block: "center" });
  }, [error, sending]);
  const [sent, setSent] = useState<SentInvoice | null>(null);
  // The discount code: what is typed, the percent it gives once applied, and what is wrong with it.
  const [firstOrder, setFirstOrder] = useState(false);
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState(0);
  const [codeError, setCodeError] = useState<string | null>(null);
  const countries = useMemo(() => countryOptions(), []);

  // Opened: start from what Stripe already holds for the client.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetch("/api/checkout", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { email?: string; name?: string; company?: boolean; companyNumber?: string; companyVat?: string; payBy?: "bank" | "link"; firstOrder?: boolean; address?: Partial<Form> | null } | null) => {
        if (!alive) return;
        if (json) {
          setEmail(json.email ?? "");
          // Claimed from the banner in this browser: applied at once, on a first order only.
          const saved = json.firstOrder ? rememberedDiscount() : "";
          setFirstOrder(Boolean(json.firstOrder));
          setCode(saved);
          setPercent(discountPercent(saved) ?? 0);
          setCodeError(null);
          setPayBy(json.payBy === "bank" ? "bank" : "link");
          setFixedCompany(Boolean(json.company) && !json.companyNumber);
          setAsCompany(Boolean(json.companyNumber));
          setForm({ ...EMPTY, name: json.name ?? "", companyNumber: json.companyNumber ?? "", companyVat: json.companyVat ?? "", ...(json.address ? { line1: json.address.line1 ?? "", city: json.address.city ?? "", state: json.address.state ?? "", postal_code: json.address.postal_code ?? "", country: json.address.country ?? "" } : {}) });
        }
        setLoaded(true);
      })
      .catch(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [open]);

  function close(next: boolean) {
    if (next || sending) return;
    onOpenChange(false);
    // Left as it was closed until the closing animation is over.
    window.setTimeout(() => {
      setSent(null);
      setError(null);
      setLoaded(false);
    }, 200);
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    const { name, companyNumber, companyVat, country, state, ...rest } = form;
    const vat = EU_COUNTRIES.has(country) ? companyVat.trim() : "";
    // A code left in the field without Apply is applied now; one that does not work stops the order, so nobody is invoiced
    // the full price while believing the discount is on.
    if (discountable && code.trim() && !applyCode()) {
      setSending(false);
      return;
    }
    const details: OrderDetails = { name, address: { ...rest, country, ...(state.trim() ? { state } : {}) }, ...(fixedCompany ? {} : { company: asCompany ? { number: companyNumber, ...(vat ? { vat } : {}) } : null }) };
    const result = await (discountable && code.trim() ? submit(details, code.trim()) : submit(details)).catch((): OrderResult => ({ error: "failed" }));
    setSending(false);
    if (result.invoice) {
      setSent(result.invoice);
      return;
    }
    setError((c.errors as Record<string, string>)[result.error ?? ""] ?? c.errors.failed);
  }

  /** Checks the typed code; the server checks it again. Returns whether it is on. */
  function applyCode(): boolean {
    const found = discountPercent(code);
    const wrong = !found ? c.errors.invalid_code : !firstOrder ? c.errors.code_used : null;
    setPercent(wrong ? 0 : (found ?? 0));
    setCodeError(wrong);
    return !wrong;
  }
  const renewalText = typeof renewal === "function" ? renewal(form.country, percent) : renewal;

  const set = (key: keyof Form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const usState = form.country === "US";

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] w-[min(94vw,36rem)] max-w-none gap-0 overflow-y-auto rounded-3xl border border-white/10 bg-[linear-gradient(170deg,#2a1a10_0%,#141518_45%)] p-0 text-[#f4f4f5] ring-0 sm:max-w-none"
      >
        <button
          type="button"
          aria-label={c.close}
          onClick={() => close(false)}
          className="absolute top-4 right-4 z-[1] flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 transition-[transform,background-color] duration-200 ease-out hover:scale-105 hover:bg-black/70"
        >
          <IconX className="size-[18px]" aria-hidden />
        </button>

        {sent ? (
          <div className="p-6 sm:p-8">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-[#ff7a1a]/15 text-[#ff8a1f]">
              <IconMailFilled className="size-7" aria-hidden />
            </span>
            <DialogTitle className="mt-5 font-heading text-3xl font-black uppercase leading-none">{c.sentTitle}</DialogTitle>
            <DialogDescription className="mt-3 text-[15px] leading-relaxed text-white/70">
              {c.sentText
                .replace("{number}", sent.number ?? "")
                .replace("{total}", formatMoney(sent.totalCents, sent.currency))
                .replace("{email}", sent.email)}
            </DialogDescription>
            <ol className="mt-5 flex flex-col gap-2.5 text-sm text-white/75">
              {[c.step1, payBy === "bank" ? c.step2Bank : c.step2, afterPaid].map((step, i) => (
                <li key={step} className="flex gap-3 rounded-xl border border-white/[0.09] bg-white/[0.04] px-3.5 py-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#ff7a1a]/15 text-xs font-bold text-[#ff8a1f]">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {sent.dueAt ? <p className="mt-4 text-xs text-white/45">{c.due.replace("{date}", formatMomentDate(sent.dueAt))}</p> : null}
            <button type="button" onClick={() => close(false)} className={cn(PILL, "mt-6 bg-primary text-primary-foreground shadow-[0_10px_26px_-12px_var(--color-primary)] hover:brightness-110")}>
              {c.done}
            </button>
          </div>
        ) : (
          <>
          {/* Writing the invoice takes Stripe a few seconds: the planet turns meanwhile, and the form (kept mounted, so
              nothing typed is lost if the order is refused) is out of sight. */}
          {sending ? (
            <div role="status" className="flex min-h-[24rem] flex-col items-center justify-center gap-5 p-8 text-center">
              <PlanetLoader className="w-44" />
              <p className="font-heading text-2xl leading-none font-black uppercase">{c.sendingTitle}</p>
              <p className="max-w-[34ch] text-sm text-white/60">{c.sendingText}</p>
            </div>
          ) : null}
          <form onSubmit={send} className={cn("p-6 sm:p-8", sending && "hidden")}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#ff8a1f]">{c.eyebrow}</p>
            <DialogTitle className="mt-2 pr-12 font-heading text-3xl font-black uppercase leading-none">{title}</DialogTitle>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
              {percent > 0 && typeof price === "function" ? (
                <>
                  <span className="text-base text-white/45 line-through">{price(form.country)}</span>
                  <span className="font-heading text-2xl font-black tracking-[-0.01em]">{price(form.country, percent)}</span>
                </>
              ) : (
                <span className="font-heading text-2xl font-black tracking-[-0.01em]">{typeof price === "function" ? price(form.country) : price}</span>
              )}
              <span className="text-[13px] text-[#9a9ba3]">{c.plusTax}</span>
            </p>
            <DialogDescription className="mt-4 rounded-xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-white/75">
              {(payBy === "bank" ? c.howBank : c.how).replace("{email}", email || c.yourEmail)} {afterPaid}
            </DialogDescription>

            <fieldset disabled={!loaded || sending} className="mt-6 grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">{c.billTo}</legend>
              {fixedCompany ? (
                <p className="text-sm text-white/60 sm:col-span-2">{c.companyNote.replace("{name}", form.name)}</p>
              ) : (
                <>
                  <div role="radiogroup" aria-label={c.buyer} className="grid grid-cols-2 gap-2 sm:col-span-2">
                    {([false, true] as const).map((value) => (
                      <button
                        key={String(value)}
                        type="button"
                        role="radio"
                        aria-checked={asCompany === value}
                        onClick={() => setAsCompany(value)}
                        className={cn(
                          "h-11 cursor-pointer rounded-xl border text-sm font-semibold transition-[transform,border-color,background-color,color] duration-200 ease-out hover:-translate-y-0.5",
                          asCompany === value ? "border-[#ff8a1f]/70 bg-[#ff7a1a]/15 text-white" : "border-white/12 bg-white/[0.03] text-white/65 hover:border-white/30 hover:text-white",
                        )}
                      >
                        {value ? c.asCompany : c.asPerson}
                      </button>
                    ))}
                  </div>
                  <label className="sm:col-span-2">
                    <span className={LABEL}>{asCompany ? c.companyName : c.name}</span>
                    <input className={FIELD} value={form.name} onChange={set("name")} required minLength={2} maxLength={120} autoComplete={asCompany ? "organization" : "name"} />
                  </label>
                </>
              )}
              <label className="sm:col-span-2">
                <span className={LABEL}>{c.country}</span>
                <select className={cn(FIELD, "cursor-pointer")} value={form.country} onChange={set("country")} required autoComplete="country">
                  <option value="" disabled>
                    {c.chooseCountry}
                  </option>
                  {countries.map((o) => (
                    <option key={o.code} value={o.code}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
              {asCompany && !fixedCompany ? (
                <CompanyNumberFields
                  country={form.country}
                  number={form.companyNumber}
                  vat={form.companyVat}
                  onNumber={(companyNumber) => setForm((f) => ({ ...f, companyNumber }))}
                  onVat={(companyVat) => setForm((f) => ({ ...f, companyVat }))}
                  fieldClassName={FIELD}
                  labelClassName={LABEL}
                />
              ) : null}
              <label className="sm:col-span-2">
                <span className={LABEL}>{c.address}</span>
                <input className={FIELD} value={form.line1} onChange={set("line1")} required maxLength={120} autoComplete="address-line1" />
              </label>
              <label>
                <span className={LABEL}>{c.city}</span>
                <input className={FIELD} value={form.city} onChange={set("city")} required maxLength={120} autoComplete="address-level2" />
              </label>
              <label>
                <span className={LABEL}>{c.postalCode}</span>
                <input className={FIELD} value={form.postal_code} onChange={set("postal_code")} required maxLength={20} autoComplete="postal-code" />
              </label>
              {usState ? (
                <label className="sm:col-span-2">
                  <span className={LABEL}>{c.state}</span>
                  <input className={FIELD} value={form.state} onChange={set("state")} required maxLength={40} placeholder="NY" autoComplete="address-level1" />
                </label>
              ) : null}
              {discountable ? (
                <div className="sm:col-span-2">
                  <label htmlFor="order-code" className={LABEL}>
                    {c.code}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="order-code"
                      className={cn(FIELD, "uppercase placeholder:normal-case")}
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        setPercent(0);
                        setCodeError(null);
                      }}
                      maxLength={40}
                      autoComplete="off"
                      placeholder={c.codePlaceholder}
                      aria-describedby="order-code-note"
                    />
                    <button type="button" onClick={applyCode} disabled={!code.trim() || percent > 0} className={cn(PILL, "shrink-0 rounded-xl border border-white/20 px-5 text-white/85 hover:bg-white/10 disabled:cursor-default")}>
                      {percent > 0 ? c.codeApplied : c.codeApply}
                    </button>
                  </div>
                  <p id="order-code-note" role={codeError ? "alert" : undefined} className={cn("mt-1.5 text-[13px]", codeError ? "text-red-200" : percent > 0 ? "text-[#4ade80]" : "text-white/45")}>
                    {codeError ?? (percent > 0 ? c.codeOn.replace("{n}", String(percent)) : firstOrder ? c.codeHint.replace("{n}", String(LAUNCH_DISCOUNT.percent)) : "")}
                  </p>
                </div>
              ) : null}
            </fieldset>

            <p className="mt-5 text-xs leading-relaxed text-white/50">
              {renewalText ? `${renewalText} ` : ""}
              {c.consentBefore}{" "}
              <Link href={termsPath(language)} target="_blank" className="font-semibold text-white/75 underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:text-white">
                {c.terms}
              </Link>{" "}
              {c.and}{" "}
              <Link href={refundsPath(language)} target="_blank" className="font-semibold text-white/75 underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:text-white">
                {c.refunds}
              </Link>
              {c.consentAfter}
            </p>
            {error ? (
              <p ref={errorRef} role="alert" className="mt-4 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </p>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="submit" disabled={!loaded || sending} className={cn(PILL, "bg-primary text-primary-foreground shadow-[0_10px_26px_-12px_var(--color-primary)] hover:brightness-110")}>
                {sending ? c.sending : c.send}
              </button>
              <button type="button" disabled={sending} onClick={() => close(false)} className={cn(PILL, "border border-white/20 text-white/80 hover:bg-white/10")}>
                {c.cancel}
              </button>
            </div>
          </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
