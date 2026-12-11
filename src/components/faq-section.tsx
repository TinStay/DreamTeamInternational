"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { IconCoins, IconMovie, IconRoute, IconSchool, IconUserCircle } from "@tabler/icons-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { JourneyItem } from "@/components/ui/scroll-journey";
import { sideTabClass, sideTabDiscClass } from "@/components/ui/button-with-icon";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { jsonLd as jsonLdHtml } from "@/lib/seo";
import { useReservedAccordionHeight } from "@/lib/use-reserved-accordion-height";

/*
 * The FAQ: the questions in topics (`faq.groups` - packs & pricing, your
 * account & video time, how we work, videos & rights, training), a topic menu on the left (a row of tabs on
 * phones) and the topic's questions as an accordion on the right, the first
 * one open; a switch slides the new list in, an answer opens and closes with
 * the accordion's own height animation. The menu wears the side-tab dress
 * (`sideTabClass`: the active topic as the site's CTA pill with its icon in
 * the gradient disc on the left). On the home journey
 * the heading, the menu and the list are the parts that travel.
 * FAQPage structured data covers every question, whatever topic is open, and
 * every topic's questions and answers are in the HTML as well (hidden until
 * opened).
 */

const GROUP_ICONS = { pricing: IconCoins, account: IconUserCircle, process: IconRoute, videos: IconMovie, training: IconSchool } as const;
type GroupKey = keyof typeof GROUP_ICONS;

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The tabs primitive paints its own active look through `data-active` (and the `line` list variant) rules, which
 * outrank the side-tab dress's plain classes - so the pill's surface is restated under those very variants.
 */
const TAB_ACTIVE =
  "after:hidden data-active:text-white dark:data-active:text-neutral-900 group-data-[variant=line]/tabs-list:data-active:bg-neutral-900 group-data-[variant=line]/tabs-list:data-active:shadow-[0_12px_32px_rgba(0,0,0,0.18)] dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-white dark:group-data-[variant=line]/tabs-list:data-active:shadow-[0_12px_32px_rgba(255,255,255,0.14)]";

export function FaqSection({ className }: { className?: string }) {
  const { t, language } = useLanguage();
  const faq = t.faq;
  const [active, setActive] = useState<string>(faq.groups[0]?.key ?? "pricing");
  const listRef = useReservedAccordionHeight<HTMLDivElement>();

  // FAQPage structured data — read by Google (rich results) and AI answer engines.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.groups.flatMap((group) =>
      group.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      }))
    ),
  };

  return (
    <section id="faq" className={cn("relative w-full py-10 sm:py-14", className)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <div className={cn("relative z-10 mx-auto w-full", language === "en" ? "px-[max(1.25rem,3vw)]" : "max-w-7xl px-4")}>
        {/* Journey parts (home): the heading first, then the topic menu from the left and the questions from the right. */}
        <JourneyItem kind="title" className={language === "en" ? "mb-10 text-left lg:mb-12" : "mb-10 text-center lg:mb-12"}>
          {language === "en" ? (
            // The English site's section head, like "How it works": eyebrow, Archivo capitals, the line under it.
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{faq.eyebrow}</p>
              <h2 className="mt-3 font-heading text-[clamp(30px,3.8vw,60px)] font-black uppercase leading-[0.95] tracking-[-0.01em] text-balance text-white">
                {faq.title1} <span className="text-section-accent">{faq.title2}</span>
              </h2>
              <p className="mt-4 max-w-[62ch] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-white/65">{faq.subtitle}</p>
            </>
          ) : (
            <>
              <h2 className="mb-6 font-heading text-[2.75rem] leading-[1.06] font-extrabold sm:text-5xl md:text-6xl text-foreground">
                {faq.title1} <span className="text-section-accent">{faq.title2}</span>
              </h2>
              <p className="mx-auto max-w-2xl text-lg text-muted-foreground">{faq.subtitle}</p>
            </>
          )}
        </JourneyItem>

        <Tabs
          value={active}
          onValueChange={(value) => setActive(String(value))}
          orientation="vertical"
          className={cn("w-full flex-col gap-6 md:flex-row md:items-start md:gap-10 lg:gap-14", language === "en" ? "" : "mx-auto max-w-5xl")}
        >
          <JourneyItem index={0} from="left" className="md:w-64 md:shrink-0 lg:w-72">
            <TabsList variant="line" className="flex h-auto w-full flex-row flex-wrap gap-2 bg-transparent p-0 md:flex-col md:items-stretch">
              {faq.groups.map((group) => {
                const Icon = GROUP_ICONS[group.key as GroupKey] ?? IconMovie;
                const isActive = group.key === active;
                return (
                  <TabsTrigger key={group.key} value={group.key} className={cn(sideTabClass(isActive), TAB_ACTIVE)}>
                    <span className={sideTabDiscClass(isActive)}>
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span>{group.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </JourneyItem>

          <JourneyItem index={1} from="right" className="min-w-0 flex-1">
            {/* The height of the tallest topic with its longest answer open is reserved, so the footer under the
                questions stays still when one opens or the topic changes. */}
            <div ref={listRef} className="relative">
            {faq.groups.map((group) => (
              // Every topic stays in the HTML (`keepMounted` - an inactive one is `hidden`) and so does every closed
              // answer (`hiddenUntilFound`), so crawlers and AI assistants read the whole FAQ, not just the open topic.
              <TabsContent key={group.key} value={group.key} keepMounted className="min-w-0">
                {/* A fresh list slides in with each topic (keyed by being the open one, so it remounts on a switch); the
                    first answer starts open. */}
                <motion.div
                  key={group.key === active ? "open" : "closed"}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <Accordion className="gap-3 sm:gap-4" defaultValue={[`${group.key}-0`]} hiddenUntilFound>
                    {group.items.map((item, i) => (
                      <AccordionItem
                        key={item.q}
                        value={`${group.key}-${i}`}
                        className="overflow-hidden rounded-2xl border border-card-border bg-card/70 px-5 shadow-sm backdrop-blur-sm transition-shadow duration-300 data-open:shadow-elevated-soft sm:rounded-3xl sm:px-7"
                      >
                        <AccordionTrigger className="py-4 text-base font-semibold text-foreground sm:py-5 sm:text-lg">{item.q}</AccordionTrigger>
                        <AccordionContent className="pb-5 text-[0.95rem] leading-relaxed text-muted-foreground sm:text-base">
                          <p>{item.a}</p>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </motion.div>
              </TabsContent>
            ))}
            </div>
          </JourneyItem>
        </Tabs>
      </div>
    </section>
  );
}
