import type { Metadata } from "next";
import { localePath } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import { RefundsEnglishContent } from "@/components/legal/refunds-english-content";
import { localeAlternates } from "@/lib/routes";
import { LOCALES, isLocale, getDictionary, type Language } from "@/lib/i18n/config";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const LAST_UPDATED = "23-12-2026";

const META: Record<Language, { title: string; description: string }> = {
  en: {
    title: "Refund Policy | Keplerbay",
    description: "How refunds work for Keplerbay video orders and subscriptions: 14 days on unused video time, free fixes, and your legal rights.",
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
      canonical: localePath(lang, `/refunds`),
      languages: localeAlternates("/refunds"),
    },
  };
}

export default async function LocaleRefundsPage({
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
      docTitle={t.legal.refundsTitle}
      lastUpdatedLabel={t.legal.lastUpdated}
      lastUpdated={LAST_UPDATED}
      backLabel={t.legal.backToHome}
    >
      <RefundsEnglishContent />
    </LegalPageShell>
  );
}
