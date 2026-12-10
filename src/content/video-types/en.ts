import { PLANS, formatPrice } from "@/lib/pricing";
import type { VideoTypeKey } from "@/lib/services/video-types";

/*
 * The copy of the video type pages (`/services/ai-video/<slug>`), part of the dictionary as `videoTypes`. Each page's text
 * is its own - written for one search, no paragraph shared between two pages. Prices come from `lib/pricing.ts`. These
 * are pages for businesses, and advertising a business needs a Business plan, so they quote the Business prices only.
 */

const price = (key: string) => formatPrice(PLANS.business.find((plan) => plan.key === key)!.price!);
const LOCAL = price("local");
const BRAND = price("brand");

export type VideoTypeCopy = {
  /** The name in the breadcrumbs, the menus and the related links. */
  name: string;
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  h1: { lead: string; accent: string };
  /** The first line is the hero's; the rest sits beside the uses. */
  intro: [string, ...string[]];
  useCases: { title: string; items: string[] };
  examples: { title: string; text: string };
  price: { q: string; a: string };
  faq: { q: string; a: string }[];
};

export const videoTypesEn = {
  shared: {
    eyebrow: "What we make",
    kindsTitle: "Pick your kind of video",
    kindsText: "Each page shows real examples, how the work runs and what it costs.",
    stats: [
      { value: "3-10", label: "days to delivery, by complexity" },
      { value: "0", label: "film crews, actors or locations to book" },
      { value: "100%", label: "yours: the videos and the source files" },
    ],
    seePricing: "See pricing",
    allWork: "More examples",
    play: "Play the film",
    comingSoon: "Video coming soon",
    close: "Close",
    casesTitle: "Case studies",
    viewCase: "Read the case study",
    faqTitle: "Questions and answers",
    related: "Other kinds of video",
    process: {
      title: "How it works",
      steps: [
        { title: "Send your brief", text: "Tell us the goal, the audience and where the video will run. Add your logo, product photos and brand guidelines." },
        { title: "Agree the script", text: "Bring your own script, or have us write one (included in the Brand plan, an add-on elsewhere). Nothing goes into production before you are happy with the story." },
        { title: "We produce it", text: "Our team directs, generates and edits every scene, then adds the voiceover and music." },
        { title: "Review and publish", text: "Watch it in your account, ask for changes within your plan's revisions, then download the final files." },
      ],
    },
  },
  pages: {
    tvAds: {
      name: "AI Commercials & TV Ads",
      tagline: "For TV, streaming and YouTube",
      metaTitle: "AI Commercials & TV Ad Production | Keplerbay",
      metaDescription: `AI commercial production for TV, streaming and YouTube: scripted, directed and edited by our team, with no shoot. Delivered in 3-10 days. Plans from ${LOCAL}/month.`,
      h1: { lead: "AI commercials", accent: "and TV ads" },
      intro: [
        "A commercial that looks like a big production, without the shoot. Our team writes, directs and edits your ad, and creates every scene with AI.",
        "A traditional commercial is priced by its crew, cast, locations and shooting days. An AI commercial has none of those, so the budget goes into the idea and the picture.",
        "It also removes the limits of a set. A street at sunrise, a storm at sea or a product the size of a building costs no more to show than a kitchen table.",
      ],
      useCases: {
        title: "When brands order an AI commercial",
        items: [
          "A 15, 20 or 30 second spot for local, cable or national TV",
          "Pre-roll and connected TV ads for YouTube and streaming platforms",
          "A campaign with several spots that share one look and one story",
          "Seasonal offers that have to be on air within days, not months",
          "Ideas that would be too expensive, too dangerous or impossible to film",
        ],
      },
      examples: { title: "Commercials we have made", text: "Restaurants, retail, electronics and home services. Open any film to watch it with sound." },
      price: {
        q: "How much does an AI commercial cost?",
        a: `Commercials for a business are made on our Business plans. Local is ${LOCAL} a month for 1.5 minutes of finished video, which is three 30-second spots. Brand is ${BRAND} a month for 3 minutes, in up to 4K with scriptwriting included. Larger campaigns are quoted individually. Prices are before tax, and you can cancel anytime.`,
      },
      faq: [
        { q: "Can an AI commercial run on TV?", a: "Yes. We deliver finished files ready for TV. Every station and platform has its own delivery requirements, so send us the spec sheet with your brief and we prepare the file to match it." },
        { q: "How long does it take to make an AI commercial?", a: "Most are delivered in 3-10 days, depending on the length and how complex the scenes are. If you have an air date, put it in the brief." },
        { q: "Will my product look like the real one?", a: "Yes, that is the part we are strictest about. We work from your product photos, logo and brand colors, and you check the result before the final files are delivered." },
        { q: "Do I have to say that the ad was made with AI?", a: "Sometimes. Some platforms ask for a label on realistic AI content, and some US states, New York among them, have rules for ads that use AI performers. The advertiser is responsible for the disclosure, so check the rules for the places where your ad will run." },
        { q: "Can you make a shorter version or a vertical one?", a: "Yes. Each video comes in one aspect ratio and length of your choice. A vertical cut or a shorter edit is made as another version and uses video time from your plan." },
      ],
    },
    corporate: {
      name: "Corporate Videos",
      tagline: "Brand films, presentations and internal video",
      metaTitle: "AI Corporate Video Production Company | Keplerbay",
      metaDescription: `Corporate video production without a film crew: company presentations, brand films, investor and event videos made with AI. From ${LOCAL}/month, delivered in 3-10 days.`,
      h1: { lead: "Corporate video", accent: "production" },
      intro: [
        "Company presentations, brand films and event openers, made without pulling your team away from work for a day of filming.",
        "Corporate video often stalls on logistics: an office to prepare, executives to schedule, a crew to bring in. We work from your brief, your brand and your message, so the only thing you schedule is the approval.",
        "When the facts change, the video can change with them. A new figure or a new product means a new edit, not a new shoot.",
      ],
      useCases: {
        title: "What companies use them for",
        items: [
          "Opening a conference, a trade show or a product presentation",
          "Explaining what the company does on the website's home page",
          "Investor and partner meetings, where the first minute matters most",
          "Onboarding, training and internal announcements",
          "Showing a service or a platform that has nothing physical to film",
        ],
      },
      examples: { title: "Corporate videos we have made", text: "Among them, two presentation films for MindGuard, a Swiss mental health platform, shown to the President of Switzerland and to Klaus Schwab." },
      price: {
        q: "How much does a corporate video cost?",
        a: `The Local plan is ${LOCAL} a month for 1.5 minutes of finished video, enough for one 90-second company presentation. The Brand plan is ${BRAND} a month for 3 minutes, with scriptwriting and delivery in up to 4K. For a longer film or a series, the Enterprise plan is built around your volume. Prices are before tax.`,
      },
      faq: [
        { q: "How long should a corporate video be?", a: "For a website or an event opener, 60 to 90 seconds is usually enough to say who you are, what you do and why it matters. Internal and training videos can run longer, and often work better as several short parts." },
        { q: "Can you use our own footage, slides or photos?", a: "Yes. Attach them to your brief. Photos of your office, your products or your people help us keep the film true to your company." },
        { q: "Our subject is technical. Can you still explain it?", a: "Yes. Software, finance, medicine and energy are hard to film, which is where AI visuals help most. You review the script first, so the facts are right before anything is produced." },
        { q: "Can the video be in more than one language?", a: "Each video includes a voiceover in one language. Another language is produced as a separate version of the same film." },
        { q: "How do you keep our material confidential?", a: "Your files are kept in private storage and your finished films are delivered through your own account, never on a public link. If you need a non-disclosure agreement, write to us before you send the brief." },
      ],
    },
    socialAds: {
      name: "Social Media Video Ads",
      tagline: "For Reels, TikTok, Shorts and feeds",
      metaTitle: "AI Social Media Video Ads Production | Keplerbay",
      metaDescription: `AI video ads for Instagram Reels, TikTok, YouTube Shorts and Facebook, produced by our team every month. Voiceover and subtitles included. Plans from ${LOCAL}/month.`,
      h1: { lead: "Social media", accent: "video ads" },
      intro: [
        "Short video ads for Reels, TikTok and Shorts, made by a production team and delivered every month, so your campaigns always have something new to run.",
        "Ads on social media wear out fast. People see the same video a few times and stop noticing it, and the cost per result climbs. The answer is a steady supply of new creative, which is hard to get from filming.",
        "With a monthly plan you decide where the seconds go: one longer story, or several short ads with a different hook in each.",
      ],
      useCases: {
        title: "What works well on social",
        items: [
          "Several openings for one ad, to find the first three seconds that hold people",
          "Vertical 9:16 ads for Reels, TikTok, Stories and Shorts",
          "Offers, launches and seasonal campaigns with a fixed date",
          "Local businesses that want to look like a national brand",
          "Retargeting ads that answer one question or one objection",
        ],
      },
      examples: { title: "Social ads we have made", text: "Vertical and wide ads for services, apps and local businesses. Open any film to watch it with sound." },
      price: {
        q: "How much do social media video ads cost?",
        a: `The Local plan is ${LOCAL} a month for 1.5 minutes of finished video: six 15-second ads, for example. The Brand plan is ${BRAND} a month for 3 minutes, or twelve 15-second ads. Both include full commercial use, which you need to advertise a business. Ad spend on the platforms is separate, and prices are before tax.`,
      },
      faq: [
        { q: "Do you also run the ad campaigns?", a: "No. We make the videos, and you or your marketing team run them. You get finished files that are ready to upload to each platform." },
        { q: "Which size do I need for Reels, TikTok and Shorts?", a: "Vertical 9:16 for all three. For the Facebook and Instagram feed, 4:5 or 1:1 takes up more of the screen than a wide video. You choose one aspect ratio for each video." },
        { q: "How long should a social media ad be?", a: "For most offers, 10 to 30 seconds is enough. The opening matters more than the length, so the product or the problem should be on screen in the first three seconds." },
        { q: "Are subtitles included?", a: "Yes, on both Business plans, along with a voiceover. Many people watch social video with the sound off, so we treat subtitles as part of the ad." },
        { q: "Can you make ads that look like a creator filmed them?", a: "Yes, we make creator-style ads with AI presenters. An AI presenter cannot be shown as a real customer giving a real review, because US advertising rules do not allow that. We write these ads so they stay on the right side of that line." },
      ],
    },
    productVideos: {
      name: "Product Videos",
      tagline: "For online stores, launches and ads",
      metaTitle: "AI Product Videos for Stores & Ads | Keplerbay",
      metaDescription: `AI product video production: your product in any setting, made from photos with no studio or shipping. For Shopify, Amazon and ads. Plans from ${LOCAL}/month.`,
      h1: { lead: "AI product", accent: "videos" },
      intro: [
        "Your product in motion, in any setting you can describe, made from the photos you already have. No studio, and nothing to ship to us.",
        "A studio shoot gives you one setting for one day. Here the same product can stand on a kitchen counter, on a mountain ridge and in a workshop, all in one consistent style.",
        "It suits products that are hard to film too: glass and liquids, very small parts, very large machines, and packaging that is not printed yet.",
      ],
      useCases: {
        title: "Where product videos earn their place",
        items: [
          "Product pages on Shopify, Amazon and your own store",
          "A launch, before the first batch has left the factory",
          "Showing how a product works, opens, pours or fits together",
          "Paid ads where the product is the hero",
          "A whole range presented in one matching style",
        ],
      },
      examples: { title: "Product videos we have made", text: "Electronics, cookware and repair services. Open any film to watch it with sound." },
      price: {
        q: "How much does a product video cost?",
        a: `With the Local plan, ${LOCAL} a month covers 1.5 minutes of finished video: four 20-second product videos, with time left for a short teaser. The Brand plan is ${BRAND} a month for 3 minutes in up to 4K. For a large catalog, the Enterprise plan is built around your volume. Prices are before tax.`,
      },
      faq: [
        { q: "What do you need from me to make a product video?", a: "Clear photos from several angles, your logo, and any detail that must not change, such as a label, a color or a texture. If the product moves or has parts, a short phone video of it helps." },
        { q: "Do I have to send you the product?", a: "No. We work from photos and drawings, so nothing is shipped. That also means we can start before the product is in stock." },
        { q: "Will the label and the colors be exact?", a: "We compare every scene with your photos. If a label, a logo or a color is off because of us, the fix is free and does not count as a revision." },
        { q: "Can I use the videos on Amazon and Shopify?", a: "Yes. Business plans include full commercial use. Tell us where the video will be uploaded and we deliver it in the right aspect ratio. Amazon also has content rules for listing videos, so check them before we write the script." },
        { q: "Can you make videos for a whole catalog?", a: "Yes. We agree one style on the first product, then repeat it across the range, so the whole store looks like one brand." },
      ],
    },
  } satisfies Record<VideoTypeKey, VideoTypeCopy>,
};
