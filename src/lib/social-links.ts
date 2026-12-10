export type SocialLink = { href: string; src: string; alt: string };

/**
 * Social profiles + their icon assets — the footer's Socials column, the contact section, the quote form's success
 * screen, the organization's `sameAs` and the llms.txt contact line. **Empty for now**: Keplerbay is a brand of its own and has no
 * profiles yet (DreamTeam's must never be listed here); every place that reads this list renders nothing while it is empty.
 */
export const SOCIAL_LINKS: readonly SocialLink[] = [];
