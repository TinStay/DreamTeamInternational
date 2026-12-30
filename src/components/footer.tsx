"use client";

import Link from "next/link";
import { Sphere } from "./iridescent-shapes";
import { IconMail } from "@tabler/icons-react";
import { openConsentSettings } from "@/lib/consent";
import { EMAIL_PRIMARY } from "@/lib/contact-info";
import { useLanguage } from "@/lib/i18n/language-context";
import { BrandWordmark } from "@/components/ui/brand-wordmark";
import { aboutPath, careersPath, contactProcessPath, homePath, investorsPath, teamAgentsPath, portfolioPath, pricingPath, privacyPath, projectsPath, refundsPath, termsPath, videoTypePath } from "@/lib/routes";
import { isVideoTypeKey } from "@/lib/services/video-types";
import { SOCIAL_LINKS } from "@/lib/social-links";
import { SocialIcon } from "@/components/social-icon";
import { cn } from "@/lib/utils";

/*
 * The site footer: the brand (logo, line, the contact email) and five link columns -
 * Order a video (with every style of video), Pricing (with the packs), Company (About us, Policies, Cookies, Terms),
 * Resources (Customers, Our work) and Socials (text links, no icon buttons; dropped while `SOCIAL_LINKS` is empty) -
 * with the copyright along the bottom.
 */

const linkClass = "text-muted-foreground transition-colors hover:text-primary";
const headingClass = "mb-2 font-heading font-semibold text-foreground";

/** The video styles under "Order a video" (keys of `packages.items`) and the packs under "Pricing" (keys of `plans.tiers`). */
const STYLES = ["socialAds", "corporate", "tvAds", "productVideos", "brandMascots", "motionGraphics", "launchVideos", "explainerVideos", "ugcAds", "realEstate", "musicVideos", "trendVideos", "shortDramas", "bookTrailers"] as const;
const PACKS = [
  { key: "personal", audience: "individual" },
  { key: "creator", audience: "individual" },
  { key: "pro", audience: "individual" },
  { key: "local", audience: "business" },
  { key: "brand", audience: "business" },
  { key: "enterprise", audience: "business" },
] as const;

export function Footer() {
  const { t, language } = useLanguage();
  const f = t.footer;
  const homeHref = homePath(language);
  const pricing = pricingPath(language);
  const styles = t.packages.items as Record<string, { title: string }>;
  const tiers = t.plans.tiers as Record<string, { name: string }>;

  return (
    <footer className="liquid-glass relative mt-20 overflow-hidden border-t border-card-border">
      <div className="relative z-10 mx-auto max-w-[88rem] px-6 pt-12 pb-28 lg:pb-12">
        <h2 className="sr-only">{f.siteLinks}</h2>
        {/* Five columns while the social profiles are parked (`SOCIAL_LINKS` empty), six with them. */}
        <div
          className={cn(
            "grid gap-10 text-center sm:grid-cols-2 sm:text-left lg:gap-8",
            SOCIAL_LINKS.length ? "lg:grid-cols-[1.5fr_1.15fr_0.9fr_0.9fr_0.9fr_0.8fr]" : "lg:grid-cols-[1.5fr_1.15fr_0.9fr_0.9fr_0.9fr]"
          )}
        >
          {/* Brand column */}
          <div className="flex flex-col items-center gap-4 sm:items-start">
            <Link href={homeHref} className="font-heading text-2xl font-bold tracking-tight">
              <BrandWordmark className="h-12" />
            </Link>
            <p className="max-w-xs text-sm text-muted-foreground">{f.desc}</p>
            <div className="flex flex-col items-center gap-2.5 text-sm sm:items-start">
              <a href={EMAIL_PRIMARY.href} className={cn(linkClass, "group inline-flex items-center gap-2")}>
                <IconMail className="size-4 shrink-0 text-primary" aria-hidden />
                <span>{EMAIL_PRIMARY.label}</span>
              </a>
            </div>
          </div>

          {/* Order a video: the link, and beneath it every style of video (the "find the package" cards). */}
          <div className="flex flex-col items-center gap-2.5 text-sm sm:items-start">
            <Link href={`${pricing}?for=individual`} className={cn(headingClass, "transition-colors hover:text-primary")}>
              {f.orderVideo}
            </Link>
            {STYLES.map((key) => (
              <Link key={key} href={isVideoTypeKey(key) ? videoTypePath(language, key) : `${pricing}?for=individual`} className={linkClass}>
                {styles[key].title}
              </Link>
            ))}
          </div>

          {/* Pricing: the link, and beneath it the packs. */}
          <div className="flex flex-col items-center gap-2.5 text-sm sm:items-start">
            <Link href={pricing} className={cn(headingClass, "transition-colors hover:text-primary")}>
              {f.pricing}
            </Link>
            {PACKS.map(({ key, audience }) => (
              <Link key={key} href={`${pricing}?for=${audience}`} className={linkClass}>
                {tiers[key].name}
              </Link>
            ))}
          </div>

          {/* Company */}
          <div className="flex flex-col items-center gap-2.5 text-sm sm:items-start">
            <h3 className={headingClass}>{f.company}</h3>
            <Link href={aboutPath(language)} className={linkClass}>
              {f.aboutUs}
            </Link>
            <Link href={careersPath(language)} className={linkClass}>
              {f.careers}
            </Link>
            <Link href={contactProcessPath(language)} className={linkClass}>
              {t.header.contact}
            </Link>
            <Link href={teamAgentsPath(language)} className={linkClass}>
              {t.header.teamAgents}
            </Link>
            <Link href={investorsPath(language)} className={linkClass}>
              {t.header.investors}
            </Link>
            <Link href={privacyPath(language)} className={linkClass}>
              {f.policies}
            </Link>
            {/* Reopens the cookie banner on its settings - consent must be as easy to change as it was to give. */}
            <button type="button" onClick={openConsentSettings} className={cn(linkClass, "cursor-pointer")}>
              {f.cookies}
            </button>
            <Link href={termsPath(language)} className={linkClass}>
              {f.terms}
            </Link>
            <Link href={refundsPath(language)} className={linkClass}>
              {f.refunds}
            </Link>
          </div>

          {/* Resources */}
          <div className="flex flex-col items-center gap-2.5 text-sm sm:items-start">
            <h3 className={headingClass}>{f.resources}</h3>
            <Link href={projectsPath(language)} className={linkClass}>
              {f.customers}
            </Link>
            <Link href={portfolioPath(language)} className={linkClass}>
              {f.ourWork}
            </Link>
          </div>

          {/* Socials: each network's icon and name - none while the list is empty. */}
          {SOCIAL_LINKS.length ? (
            <div className="flex flex-col items-center gap-2.5 text-sm sm:items-start">
              <h3 className={headingClass}>{f.socials}</h3>
              {SOCIAL_LINKS.map((s) => (
                <a key={s.alt} href={s.href} target="_blank" rel="noopener noreferrer" className={cn(linkClass, "group inline-flex items-center gap-2")}>
                  <SocialIcon name={s.alt} className="size-6" />
                  {s.alt}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/10 pt-8 text-xs text-muted-foreground md:flex-row">
          <p>
            © {new Date().getFullYear()} {f.copy}
          </p>
          <p>{f.legalLine}</p>
        </div>
      </div>

      <div className="pointer-events-none absolute right-[-5%] bottom-[-20%] opacity-20">
        <Sphere className="scale-75 grayscale" />
      </div>
    </footer>
  );
}
