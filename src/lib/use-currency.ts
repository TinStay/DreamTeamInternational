"use client";

import { useSyncExternalStore } from "react";
import { isCurrency, type Currency } from "@/lib/pricing";

/**
 * The currency prices are **shown** in: euro for a visitor in the European Union, dollars for everyone else. Dollars on
 * the server and while hydrating (the site sells to the US first, and the server HTML must not depend on the visitor);
 * then, on the client: the visitor's own pick on the pricing page (kept in this browser), else what `/api/currency`
 * says - a signed-in client's billing country, or the country the request came from. What a client is **charged** in is
 * decided on the server from their billing country (`lib/client-currency.ts`), never from this.
 */
const KEY = "kb_currency";
let current: Currency = "usd";
let asked = false;
const listeners = new Set<() => void>();

function set(next: Currency) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!asked) {
    asked = true;
    let picked: string | null = null;
    try {
      picked = window.localStorage.getItem(KEY);
    } catch {
      /* private mode: no stored pick */
    }
    if (isCurrency(picked)) set(picked);
    else {
      fetch("/api/currency")
        .then((res) => (res.ok ? res.json() : null))
        .then((json: { currency?: unknown } | null) => {
          if (isCurrency(json?.currency)) set(json.currency);
        })
        .catch(() => undefined);
    }
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useCurrency(): Currency {
  return useSyncExternalStore(subscribe, () => current, () => "usd" as Currency);
}

/** The visitor picks a currency themself (the pricing page's switch): shown from now on in this browser. */
export function pickCurrency(next: Currency) {
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* shown for this visit only */
  }
  set(next);
}
