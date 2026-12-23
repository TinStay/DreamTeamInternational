import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SignInPageView } from "@/components/sign-in-page-view";
import { LOCALES, getDictionary, isLocale } from "@/lib/i18n/config";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getDictionary(lang).signup.page.metaTitle, robots: { index: false, follow: false } };
}

/** Where the button in the sign-in email lands (`/api/auth/email`). */
export default async function SignInPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <SignInPageView />;
}
