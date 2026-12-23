import { Fragment } from "react";
import { linkHref } from "@/lib/links";

/** Text a client typed, with its web links made clickable (`linkHref`: http and https only). */
export function LinkedText({ text }: { text: string }) {
  return text.split(/(\s+)/).map((part, i) => {
    const href = linkHref(part);
    return href ? (
      <a key={i} href={href} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-[#ffb066] underline underline-offset-2 transition-colors duration-200 hover:text-white">
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    );
  });
}
