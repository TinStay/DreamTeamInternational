"use client";

import { useEffect, useState } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

type NameMeta = { full_name?: string; name?: string };

/** The name the sign-in account carries (Google / Microsoft give one), else the first part of the email. */
export function signInName(user: Pick<User, "email" | "user_metadata">, emailPrefix = true): string {
  const meta = (user.user_metadata ?? {}) as NameMeta;
  return meta.full_name || meta.name || (emailPrefix ? user.email?.split("@")[0] : "") || "";
}

/**
 * The name a person carries on the site - on their comments and notes, on a project they send, in the account menu:
 * **the name on their profile** (typed on the account page, or taken from their first order), then the sign-in name.
 * An email sign-up has no sign-in name, so a client who ordered as "Plan Tester" signed their comments "plan3012", the
 * first part of their address (found 30-12-2026). The team's accounts go the same way: our replies carry our own names
 * - and with `team`, never the first part of a work address: a team member with no name yet signs as "Keplerbay team"
 * (the empty name the comment list falls back from). Never throws: a profile that cannot be read leaves the sign-in name.
 */
export async function displayNameOf(supabase: SupabaseClient, user: Pick<User, "id" | "email" | "user_metadata">, { team = false }: { team?: boolean } = {}): Promise<string> {
  try {
    const { data } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    const name = typeof data?.full_name === "string" ? data.full_name.trim() : "";
    if (name) return name;
  } catch {
    // Fall through to the sign-in name.
  }
  return signInName(user, !team);
}

/** Sent by the profile form once a new name is saved, so the account menu shows it without a reload. */
export const PROFILE_CHANGED_EVENT = "kb-profile-changed";
export const notifyProfileChanged = () => window.dispatchEvent(new Event(PROFILE_CHANGED_EVENT));

/** The signed-in person's name for the header's account menu: the sign-in name at once, the profile's once it is read. */
export function useDisplayName(user: User): string {
  const [named, setNamed] = useState<{ id: string; name: string } | null>(null);
  useEffect(() => {
    let alive = true;
    const read = () =>
      void displayNameOf(createClient(), user).then((name) => {
        if (alive) setNamed({ id: user.id, name });
      });
    read();
    window.addEventListener(PROFILE_CHANGED_EVENT, read);
    return () => {
      alive = false;
      window.removeEventListener(PROFILE_CHANGED_EVENT, read);
    };
  }, [user]);
  return named?.id === user.id && named.name ? named.name : signInName(user);
}
