export type SocialLink = { href: string; alt: string };

/**
 * Keplerbay's own social profiles (made by the owner on 28-12-2026; DreamTeam's must never be listed here): the footer's
 * Socials column, the organization's `sameAs` and the llms.txt contact line. `alt` is the network's name - the link's
 * text and the key of its icon (`social-icon.tsx`). Every place that reads the list renders nothing while it is empty.
 * The YouTube and LinkedIn addresses were checked on 28-12-2026; the owner confirms the others.
 */
export const SOCIAL_LINKS: readonly SocialLink[] = [
  { href: "https://www.linkedin.com/company/keplerbay", alt: "LinkedIn" },
  { href: "https://www.instagram.com/keplerbay/", alt: "Instagram" },
  { href: "https://www.youtube.com/@keplerbay", alt: "YouTube" },
  { href: "https://www.facebook.com/profile.php?id=61598411540112", alt: "Facebook" },
  { href: "https://x.com/keplerbay", alt: "X" },
  { href: "https://www.tiktok.com/@keplerbay", alt: "TikTok" },
  { href: "https://www.threads.com/@keplerbay", alt: "Threads" },
];
