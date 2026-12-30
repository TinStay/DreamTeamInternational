"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";
import { CREDITS_CHANGED } from "@/lib/supabase/use-credits";
import { WAITING_ORDER_COLUMNS, waitingFromRows, type WaitingOrder } from "@/lib/waiting-orders";

/**
 * The signed-in client's orders whose invoice is still to be paid (`lib/waiting-orders.ts`), newest first - `null`
 * until the first answer. Read again whenever the video time changes (a payment has arrived). `enabled=false` skips it.
 */
export function useWaitingOrders(enabled = true): WaitingOrder[] | null {
  const [orders, setOrders] = useState<WaitingOrder[] | null>(null);

  const load = useCallback(async () => {
    if (!supabaseConfigured) return setOrders([]);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return setOrders([]);
    // Only this account's own rows: a team account can read everyone's orders, but what it owes is its own.
    const { data } = await supabase.from("orders").select(WAITING_ORDER_COLUMNS).eq("user_id", auth.user.id).eq("status", "pending");
    setOrders(waitingFromRows(data as Record<string, unknown>[] | null));
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const first = window.setTimeout(() => void load(), 0);
    const onChange = () => void load();
    window.addEventListener(CREDITS_CHANGED, onChange);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener(CREDITS_CHANGED, onChange);
    };
  }, [enabled, load]);

  return orders;
}
