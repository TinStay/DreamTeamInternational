/**
 * The launch discount (the owner, 23-12-2026): 20% off a client's **first order**, with a code. The banner over every page
 * and the About page open the window with the code (`components/discount-dialog.tsx`), which also remembers it in this
 * browser; the order window has the field and fills it in; `/api/checkout` decides. The code is public - what keeps it to
 * one order is the server's check that the client has no paid order yet (`isFirstOrder`, `lib/orders.ts`), and that no
 * unpaid invoice carries it already. On a plan it is the first invoice only: the renewals are at the list price.
 */
export const LAUNCH_DISCOUNT = { code: "LAUNCH20", percent: 20 } as const;

/** The percent a typed code gives, or `null` for a code we do not have. Case and spaces do not matter. */
export function discountPercent(code: unknown): number | null {
  if (typeof code !== "string") return null;
  return code.replace(/\s+/g, "").toUpperCase() === LAUNCH_DISCOUNT.code ? LAUNCH_DISCOUNT.percent : null;
}

/** A price in cents with the discount taken off, rounded to the cent. */
export const discounted = (cents: number, percent: number) => cents - Math.round((cents * percent) / 100);

const STORE = "kb-discount";
const DISCOUNT_EVENT = "keplerbay:open-discount";

/** Remembers the code in this browser, so the order window can fill it in. Storage may be blocked: then it is typed. */
export function rememberDiscount() {
  try {
    window.localStorage.setItem(STORE, LAUNCH_DISCOUNT.code);
  } catch {
    /* the visitor types it */
  }
}

export function rememberedDiscount(): string {
  try {
    const code = window.localStorage.getItem(STORE) ?? "";
    return discountPercent(code) ? code : "";
  } catch {
    return "";
  }
}

/** Opens the window with the code from anywhere (mounted once, by the announcement bar). */
export const openDiscount = () => window.dispatchEvent(new Event(DISCOUNT_EVENT));
export function onOpenDiscount(open: () => void) {
  window.addEventListener(DISCOUNT_EVENT, open);
  return () => window.removeEventListener(DISCOUNT_EVENT, open);
}
