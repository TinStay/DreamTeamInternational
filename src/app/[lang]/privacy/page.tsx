import type { Metadata } from "next";
import { localePath } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import { PrivacyEnglishContent } from "@/components/legal/privacy-english-content";
import { localeAlternates } from "@/lib/routes";
import { LOCALES, isLocale, getDictionary, type Language } from "@/lib/i18n/config";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const LAST_UPDATED = "23-12-2026";

const META: Record<Language, { title: string; description: string }> = {
  en: {
    title: "Privacy Policy | Keplerbay",
    description:
      "How Keplerbay collects, uses and shares personal information and cookies, and your privacy rights under US state laws (CCPA / CPRA) and the GDPR.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    title: META[lang].title,
    description: META[lang].description,
    alternates: {
      canonical: localePath(lang, `/privacy`),
      languages: localeAlternates("/privacy"),
    },
  };
}

export default async function LocalePrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <LegalPageShell
      homeHref={localePath(lang)}
      docTitle={t.legal.privacyTitle}
      lastUpdatedLabel={t.legal.lastUpdated}
      lastUpdated={LAST_UPDATED}
      backLabel={t.legal.backToHome}
    >
      <PrivacyEnglishContent />
    </LegalPageShell>
  );
}
