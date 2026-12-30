"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, dictionaries, localePath, publicPathname, type Language, type Dictionary } from "./config";

// Re-exported so existing imports from "@/lib/i18n/language-context" keep working.
export { LOCALES };
export type { Language };

// The locale is the path's first segment when it names one; English, the default, has no segment (`/pricing`).
function getRouteLanguage(pathname: string | null): Language {
  const segment = pathname?.split("/")[1] ?? "";
  return (LOCALES as readonly string[]).includes(segment) ? (segment as Language) : DEFAULT_LOCALE;
}

/** The same page in another language: the path without its own language's prefix, under the target's. */
function switchLocalePath(path: string, target: Language): string {
  const current = getRouteLanguage(path);
  const bare = current === DEFAULT_LOCALE ? publicPathname(path) : path.slice(`/${current}`.length) || "/";
  return localePath(target, bare === "/" ? "" : bare);
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const routeLanguage = useMemo(() => getRouteLanguage(pathname), [pathname]);

  useEffect(() => {
    localStorage.setItem("app-lang", routeLanguage);
  }, [routeLanguage]);

  const [language, setLanguage] = useState<Language>(routeLanguage);

  // The address decides the language: a new route language is taken while rendering, not in an effect.
  const [seenRoute, setSeenRoute] = useState(routeLanguage);
  if (seenRoute !== routeLanguage) {
    setSeenRoute(routeLanguage);
    setLanguage(routeLanguage);
  }

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const handleSetLanguage = (lang: Language) => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";

    if (lang === routeLanguage) {
      setLanguage(lang);
      localStorage.setItem("app-lang", lang);
      return;
    }

    const nextPath = switchLocalePath(pathname || "/", lang);
    router.push(`${nextPath}${hash}`, { scroll: false });
    setLanguage(lang);
    localStorage.setItem("app-lang", lang);
  };

  const t = dictionaries[language];

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
