import type { Metadata } from "next";
import { localePath } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { ProjectCaseStudyView } from "@/components/projects/project-case-study-view";
import { localeAlternates, projectPath } from "@/lib/routes";
import { LOCALES, isLocale, getDictionary } from "@/lib/i18n/config";
import { LISTED_PROJECTS, UNLISTED_PROJECT_KEYS, getProject, isProjectKey } from "@/lib/projects";
import { BRAND_NAME } from "@/lib/brand";
import { jsonLd, openGraphFor } from "@/lib/seo";
import { caseStudyGraph, projectImage } from "@/lib/seo-graph";

// Every case study on the site is pre-rendered; unknown slugs / locales, and the ones taken off the site, 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => LISTED_PROJECTS.map((project) => ({ lang, slug: project.id })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang) || !isProjectKey(slug)) return {};
  const project = getProject(slug);
  const t = getDictionary(lang);
  const item = t.projects.items[slug];
  // "<Client> Case Study: <headline>", with the brand after it only while the whole title stays within the ~60
  // characters Google shows - the client and the headline are what a searcher reads, so they are never cut for it.
  const base = t.projects.detail.metaTitle.replace("{name}", item.name).replace("{headline}", item.headline);
  const branded = `${base} | ${BRAND_NAME}`;
  // A headline too long for that drops the words "Case Study" (the breadcrumb and the page still say it).
  const short = `${item.name}: ${item.headline}`;
  const title = branded.length <= 60 ? branded : base.length <= 60 ? base : short;
  return {
    title,
    description: item.description,
    // A case study that is off the site's lists is not offered to search engines either.
    ...(UNLISTED_PROJECT_KEYS.has(slug) ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      canonical: localePath(lang, `/projects/${slug}`),
      languages: localeAlternates(`/projects/${slug}`),
    },
    // The film's YouTube poster as the share image (the branded fallback for a film that is not on YouTube).
    openGraph: openGraphFor(lang, {
      title,
      description: item.description,
      path: projectPath(lang, slug),
      image: project?.videoId
        ? { url: projectImage(project), width: 480, height: 360, alt: `${item.name} — ${item.headline}` }
        : undefined,
    }),
  };
}

export default async function LocaleProjectPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const project = getProject(slug);
  if (!project || UNLISTED_PROJECT_KEYS.has(slug)) notFound();
  return (
    <>
      {/* The case study as structured data: the page about the client, its film as a VideoObject (`lib/seo-graph.ts`). */}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(caseStudyGraph(project, lang))} />
      <ProjectCaseStudyView project={project} />
    </>
  );
}
