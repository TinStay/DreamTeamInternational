"use client";

import Image from "next/image";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { videoTypePath } from "@/lib/routes";
import { VIDEO_TYPE_KEYS, type VideoTypeKey } from "@/lib/services/video-types";
import { cn } from "@/lib/utils";

/**
 * The kinds of video that have a page of their own, as picture cards: on the AI video service page (all of them) and at
 * the foot of each kind's page (`except` the one being read).
 */
export function VideoTypeCards({ title, text, except, className }: { title: string; text?: string; except?: VideoTypeKey; className?: string }) {
  const { t, language } = useLanguage();
  const keys = VIDEO_TYPE_KEYS.filter((key) => key !== except);
  return (
    <section aria-labelledby="video-types-title" className={className}>
      <h2 id="video-types-title" className="font-heading text-[clamp(26px,3vw,46px)] leading-[1.02] font-black uppercase tracking-tight text-balance">
        {title}
      </h2>
      {text ? <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-white/70">{text}</p> : null}
      <ul className={cn("mt-8 grid gap-4 sm:grid-cols-2", keys.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
        {keys.map((key) => {
          const copy = t.videoTypes.pages[key];
          return (
            <li key={key}>
              <Link
                href={videoTypePath(language, key)}
                className="group relative flex aspect-[4/3] cursor-pointer flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-[#141518] p-5 transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[#ff7a1a]/50 hover:shadow-[0_30px_60px_-28px_rgba(255,106,20,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff8a1f]"
              >
                <Image
                  src={`/packages/${key}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.45)_40%,transparent_75%)]" />
                <span className="relative font-heading text-xl leading-tight font-black uppercase tracking-tight">{copy.name}</span>
                <span className="relative mt-1.5 flex items-center justify-between gap-3 text-sm text-white/80">
                  {copy.tagline}
                  <IconArrowRight className="size-5 shrink-0 text-[#ff8a1f] transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
