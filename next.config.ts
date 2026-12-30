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
      // English has no prefix (the owner, 28-12-2026): the old /en addresses, and the /bg and /zh ones before them, lead
      // to the short ones for good. The specific rules stand before the general ones.
      { source: "/en/individual", destination: "/training/individual", permanent: true },
      { source: "/bg/individual", destination: "/training/individual", permanent: true },
      { source: "/individual", destination: "/training/individual", permanent: true },
      // Video only, for now (10-12-2026): one services hub, and the retired services lead to it. Temporary, so they can return.
      { source: "/services", destination: "/services/ai-video", permanent: false },
      { source: "/services/brand-mascots", destination: "/services/ai-video/brand-mascots", permanent: false },
      { source: "/services/:old(ai-images|ai-automation)", destination: "/services/ai-video", permanent: false },
      { source: "/en/services", destination: "/services/ai-video", permanent: false },
      { source: "/en/services/brand-mascots", destination: "/services/ai-video/brand-mascots", permanent: false },
      { source: "/en/services/:old(ai-images|ai-automation)", destination: "/services/ai-video", permanent: false },
      { source: "/:old(en|bg|zh)", destination: "/", permanent: true },
      { source: "/:old(en|bg|zh)/:path*", destination: "/:path*", permanent: true },
    ];
  },
  async rewrites() {
    return {
      // The pages live under `[lang]`; an address without a language is the English page. Not the API, the sign-in
      // callback, Next's own files, the share image or anything with a file extension (pictures, sitemap.xml, llms.txt).
      beforeFiles: [
        { source: "/", destination: "/en" },
        {
          source: "/:path((?!en/|en$|api/|auth/|_next/|_vercel/|opengraph-image)(?!.*\\.[a-zA-Z0-9]+$).+)",
          destination: "/en/:path",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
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
