import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow quality={100} usages (flags, service icons) without dev warnings.
    qualities: [75, 100],
    // YouTube thumbnails for the home-page portfolio teaser marquee.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  // The 404 page for an address no route matches (`app/global-not-found.tsx`): the root layout sits under `[lang]`.
  // `inlineCss`: the styles travel inside the page. As a separate file they shared a phone's connection with twenty
  // scripts, and a first visit stayed blank for four seconds (1.6 without the wait). Production builds only.
  experimental: { globalNotFound: true, inlineCss: true },
  async redirects() {
    return [
      // The International site is English only: the bare domain opens /en (temporary, so a locale can come back later
      // without a cached permanent redirect in the way), and every old /bg link lands on its English page.
      { source: "/", destination: "/en", permanent: false },
      { source: "/bg", destination: "/en", permanent: true },
      { source: "/bg/individual", destination: "/en/training/individual", permanent: true },
      { source: "/bg/:path*", destination: "/en/:path*", permanent: true },
      { source: "/privacy", destination: "/en/privacy", permanent: true },
      { source: "/terms", destination: "/en/terms", permanent: true },
      { source: "/refunds", destination: "/en/refunds", permanent: true },
      { source: "/training", destination: "/en/training", permanent: true },
      { source: "/individual", destination: "/en/training/individual", permanent: true },
      { source: "/en/individual", destination: "/en/training/individual", permanent: true },
      // Video only, for now (10-12-2026): one services hub, and the retired services lead to it. Temporary, so they can return.
      { source: "/en/services", destination: "/en/services/ai-video", permanent: false },
      { source: "/en/services/brand-mascots", destination: "/en/services/ai-video/brand-mascots", permanent: false },
      { source: "/en/services/:old(ai-images|ai-automation)", destination: "/en/services/ai-video", permanent: false },
      // Retired Chinese locale → English (replaces the old /zh middleware redirect).
      { source: "/zh", destination: "/en", permanent: true },
      { source: "/zh/:path*", destination: "/en/:path*", permanent: true },
    ];
  },
  async headers() {
    // Baseline security headers. A Content-Security-Policy is intentionally
    // omitted — it needs an allowlist for PostHog, Vercel Analytics, YouTube
    // embeds, Google Fonts, and styled-components, so add it separately with
    // proper testing.
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
