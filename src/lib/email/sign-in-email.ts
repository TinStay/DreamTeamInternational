import { copy, fill, type ProjectEmail } from "@/lib/email/compose";
import { renderBrandEmail } from "@/lib/email/layout";

/** The email that signs a client in: a code to type into the log-in window, and a button that does the same on any device. */
export function signInEmail(code: string, link: string, isNew: boolean): ProjectEmail {
  const e = copy();
  const c = e.signIn;
  const subject = fill(c.subject, { code });
  const { html, text } = renderBrandEmail({
    preheader: c.intro,
    eyebrow: c.eyebrow,
    title: isNew ? c.titleNew : c.title,
    paragraphs: [c.intro],
    quote: { label: c.codeLabel, text: code },
    buttons: [{ label: c.button, href: link }],
    footnotes: [c.expires, c.ignore],
  });
  return { subject, html, text };
}
