import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VideoTypePageView } from "@/components/services/video-type-page-view";
import { LOCALES, getDictionary, isLocale } from "@/lib/i18n/config";
import { localeAlternates, videoTypePath } from "@/lib/routes";
import { jsonLd, openGraphFor } from "@/lib/seo";
import { videoTypeGraph } from "@/lib/seo-graph";
import { VIDEO_TYPES, VIDEO_TYPE_KEYS, VIDEO_TYPE_SERVICE, videoTypeBySlug } from "@/lib/services/video-types";

export const dynamicParams = false;

type Params = Promise<{ lang: string; slug: string; sub: string }>;

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => VIDEO_TYPE_KEYS.map((key) => ({ lang, slug: VIDEO_TYPE_SERVICE, sub: VIDEO_TYPES[key].slug })));
}

async function resolve(params: Params) {
  const { lang, slug, sub } = await params;
  const key = slug === VIDEO_TYPE_SERVICE ? videoTypeBySlug(sub) : undefined;
  return isLocale(lang) && key ? { lang, key } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = await resolve(params);
  if (!page) return {};
  const copy = getDictionary(page.lang).videoTypes.pages[page.key];
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: videoTypePath(page.lang, page.key),
      languages: localeAlternates(`/services/${VIDEO_TYPE_SERVICE}/${VIDEO_TYPES[page.key].slug}`),
    },
    openGraph: openGraphFor(page.lang, { title: copy.metaTitle, description: copy.metaDescription, path: videoTypePath(page.lang, page.key) }),
  };
}

export default async function LocaleVideoTypePage({ params }: { params: Params }) {
  const page = await resolve(params);
  if (!page) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(videoTypeGraph(page.lang, page.key))} />
      <VideoTypePageView kind={page.key} />
    </>
  );
}
