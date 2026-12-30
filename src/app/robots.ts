import type { MetadataRoute } from "next";
import { localePrefix } from "@/lib/i18n/config";
import { LOCALES } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/seo";

/*
 * Everyone may crawl everything but the API and the signed-in areas (the
 * brief written for AI assistants is `/llms.txt` + `/llms-full.txt`). The AI
 * assistants / answer engines are named as well, so their access is explicit and cannot be
 * lost to a copied blanket rule later: the convention is one plain bot per
 * operator for training, a "SearchBot" for its search index and a "User"
 * agent for live fetches on a person's behalf - all welcome, so Keplerbay
 * can be found and cited in ChatGPT, Claude, Gemini, Perplexity, Copilot,
 * Meta AI, Apple Intelligence, Mistral and the rest. (Googlebot / Bingbot
 * fall under the "*" rule; `Google-Extended` / `Applebot-Extended` are
 * control tokens for Gemini / Apple Intelligence, never seen in logs.)
 */
const AI_CRAWLERS = [
  // OpenAI (ChatGPT): training, the search index, live browsing
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic (Claude)
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Claude-Web",
  "anthropic-ai",
  // Google (Gemini / AI Overviews)
  "Google-Extended",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Microsoft Copilot rides Bing's index (Bingbot, under "*")
  // Apple Intelligence
  "Applebot",
  "Applebot-Extended",
  // Meta AI
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "FacebookBot",
  // Mistral
  "MistralAI-User",
  // Amazon (Alexa / Rufus)
  "Amazonbot",
  // DuckDuckGo AI answers, You.com
  "DuckAssistBot",
  "YouBot",
  // Open data sets and other model builders
  "CCBot",
  "cohere-ai",
  "AI2Bot",
  "Diffbot",
  "Bytespider",
];

/**
 * The signed-in areas - the client's account and projects, the team's dashboard - and the sign-in callback: nothing
 * there is public (each page redirects a visitor to the log-in and says `noindex` besides), so crawlers need not spend
 * their visits on them.
 */
const PRIVATE_SEGMENTS = ["account", "my-projects", "profile", "admin", "team", "sign-in"];

export default function robots(): MetadataRoute.Robots {
  const disallow = [
    "/api/",
    "/auth/",
    ...LOCALES.flatMap((lang) => PRIVATE_SEGMENTS.map((segment) => `${localePrefix(lang)}/${segment}`)),
  ];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      // Explicitly allow AI crawlers (same access as everyone else).
      { userAgent: AI_CRAWLERS, allow: "/", disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
