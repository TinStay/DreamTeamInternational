"use client";

import { useEffect, useRef, useState } from "react";
import { IconArrowRight, IconLoader2 } from "@tabler/icons-react";
import { BrandWordmark } from "@/components/ui/brand-wordmark";
import { GradientBlurPageBg } from "@/components/ui/gradient-blur-bg";
import { useLanguage } from "@/lib/i18n/language-context";
import { MAIN_WITH_FIXED_PAGE_BG_CLASS } from "@/lib/page-shell";
import { loginPath, myProjectsPath, safeNextPath } from "@/lib/routes";
import { createClient } from "@/lib/supabase/client";
import { supabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

const PILL =
  "group inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_45%,#ffb066_100%)] px-7 text-[15px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(255,106,20,1)] disabled:cursor-wait disabled:opacity-70";

/**
 * The page the sign-in email's button opens: one press signs the client in, on whatever device they opened the email.
 * It waits for the press on purpose - mail scanners open every link, and the code works once. The token is taken out of
 * the address as soon as it is read.
 */
export function SignInPageView() {
  const { t, language } = useLanguage();
  const p = t.signup.page;
  const token = useRef<string | null>(null);
  const next = useRef<string | null>(null);
  const [state, setState] = useState<"ready" | "busy" | "expired">("ready");
  // Where a new link should lead back to; set together with `expired`, so nothing reads the ref while rendering.
  const [retry, setRetry] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    if (!params.get("token")) return;
    token.current = params.get("token");
    next.current = safeNextPath(params.get("next"));
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);

  async function signIn() {
    if (!token.current || !supabaseConfigured) {
      setRetry(next.current);
      setState("expired");
      return;
    }
    setState("busy");
    const { error } = await createClient()
      .auth.verifyOtp({ token_hash: token.current, type: "email" })
      .catch(() => ({ error: true }));
    if (error) {
      token.current = null;
      setRetry(next.current);
      setState("expired");
      return;
    }
    window.location.assign(next.current ?? myProjectsPath(language));
  }

  const expired = state === "expired";
  return (
    <main className={cn(MAIN_WITH_FIXED_PAGE_BG_CLASS, "theme-dark")}>
      <div className="fixed inset-0 z-[-1]">
        <GradientBlurPageBg className="h-full w-full" />
      </div>
      <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[linear-gradient(170deg,#2a1a10_0%,#141518_45%)] p-8 text-center text-white shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95)]">
          <BrandWordmark priority className="mx-auto h-9 w-auto" />
          <h1 className="mt-7 font-heading text-2xl font-black uppercase leading-[1.05]">{expired ? p.expiredTitle : p.title}</h1>
          <p role={expired ? "alert" : undefined} className="mt-3 text-[15px] leading-relaxed text-white/65">
            {expired ? p.expiredText : p.text}
          </p>
          {expired ? (
            // A plain link: the log-in window opens on the home page.
            <a href={loginPath(language, retry ?? myProjectsPath(language))} className={cn(PILL, "mt-7")}>
              {p.again}
            </a>
          ) : (
            <button type="button" onClick={() => void signIn()} disabled={state === "busy"} className={cn(PILL, "mt-7")}>
              {p.button}
              {state === "busy" ? <IconLoader2 className="size-4 animate-spin" aria-hidden /> : <IconArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
