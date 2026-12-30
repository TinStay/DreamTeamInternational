import type { Metadata } from "next";
import { localePath } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { TeamAgentsPageView } from "@/components/team-agents-page-view";
import { LOCALES, isLocale, getDictionary } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.teamAgents.metaTitle,
    description: t.teamAgents.metaDescription,
    alternates: { canonical: localePath(lang, `/services/ai-video-agents`), languages: localeAlternates("/services/ai-video-agents") },
  };
}

export default async function TeamAgentsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <TeamAgentsPageView />;
}
