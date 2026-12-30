import { PLANS, formatPrice, type Audience, type PlanKey } from "@/lib/pricing";
import type { VideoTypeKey } from "@/lib/services/video-types";

/*
 * The copy of the video type pages (`/services/ai-video/<slug>`), part of the dictionary as `videoTypes`. Each page's text
 * is its own - written for one search, no paragraph shared between two pages. Prices come from `lib/pricing.ts`. These
 * are pages for businesses, so their texts quote the Business prices, and every plan includes commercial use since 23-12-2026:
 * the plan section shows all six plans and highlights one Individual and one Business plan (`fits`).
 *
 * The topic of each page was picked from US search data on 10-12-2026 (searches a month): AI commercials 2,400 · corporate
 * video production 1,900 · social media video production 210 · AI product video 210 · animated explainer video 390 and
 * explainer video company 390 · AI UGC 1,900 · real estate marketing video 210 · music video production 390 · brand mascot
 * 1,600 and animated mascot 480 · motion graphics studio 390, motion graphics services 170 and logo animation 4,400 ·
 * launch video 390 and product launch video 260. Keep one topic per page, so the pages never compete with each other.
 *
 * Added on 29-12-2026 (same source): short dramas - AI drama 4,400, AI short drama 1,600, AI drama series 1,000, AI short
 * film 720 (mostly viewers and people looking for a tool; almost no production companies in the results) · book trailers -
 * book trailer 1,600, book trailer examples 320, how to make a book trailer 210, book trailer maker 140, book trailer
 * services 50 (authors and publishers; the results for "services" are all companies that sell them).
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
  /** The plan that fits this kind of video best, one for each audience, and why in one sentence. The page shows every
   * plan and highlights these two (the owner, 28-12-2026); names, prices and volumes come from `lib/pricing.ts`. */
  fits: Record<Audience, { plan: PlanKey; why: string }>;
  price: { q: string; a: string };
  faq: { q: string; a: string }[];
};

export const videoTypesEn = {
  shared: {
    eyebrow: "What we make",
    kindsTitle: "Pick your kind of video",
    kindsText: "Each page shows what the video is for, how the work runs, what it costs and which plan fits.",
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
    buyersTitle: "Which plan fits you",
    bestFit: "Best fit",
    bestFitFor: "Best fit for {kind}",
    ofVideo: "{volume} {unit}",
    comparePlans: "Compare the plans",
    related: "Other kinds of video",
    process: {
      title: "How it works",
      steps: [
        { title: "Send your brief", text: "Tell us the goal, the audience and where the video will run. Add your logo, product photos and brand guidelines." },
        { title: "Agree the script", text: "Bring your own script, or have us write one (included in the Brand plan, an add-on on the other plans). Nothing goes into production before you are happy with the story." },
        { title: "Agents and people produce it", text: "Our AI agents generate and edit the scenes and add the voiceover and music, with our team guiding the work." },
        { title: "Review and publish", text: "Watch it in your account, ask for changes within your plan's revisions, then download the final files." },
      ],
    },
  },
  pages: {
    tvAds: {
      name: "AI Commercials & TV Ads",
      tagline: "For TV, streaming and YouTube",
      metaTitle: "AI Commercials & TV Ad Production | Keplerbay",
      metaDescription: `AI commercial production for TV, streaming and YouTube: made by our AI agents, with our team guiding the work. Delivered in 3-10 days. Plans from ${LOCAL}/month.`,
      h1: { lead: "AI commercials", accent: "and TV ads" },
      intro: [
        "A commercial that looks like a big production, without the shoot. Our AI agents write, generate and edit your ad, with our team guiding the work.",
        "A traditional commercial is priced by its crew, cast, locations and shooting days. An AI commercial has none of those, so the budget goes into the idea and the picture.",
        "It also removes the limits of a set. A street at sunrise, a storm at sea or a product the size of a building costs no more to show than a kitchen table.",
      ],
      useCases: {
        title: "When brands order an AI commercial",
        items: [
          "A 15, 20 or 30 second spot for local, cable or national TV",
          "Pre-roll and connected TV ads for YouTube and streaming platforms",
          "A campaign with several spots that share one look and one story",
          "Seasonal offers that have to be on air within days",
          "Ideas that would be too expensive, too dangerous or impossible to film",
        ],
      },
      examples: { title: "Commercials we have made", text: "Restaurants, retail, electronics and home services. Open any film to watch it with sound." },
      fits: {
        individual: { plan: "pro", why: "A minute a month is two 30-second spots, finished with sound design and color grading." },
        business: { plan: "brand", why: "Several spots a month in one look, in up to 4K, with the scripts written for you." },
      },
      price: {
        q: "How much does an AI commercial cost?",
        a: `Commercials for a business are made on our Business plans. Local is ${LOCAL} a month for 1.5 minutes of finished video, which is three 30-second spots. Brand is ${BRAND} a month for 3 minutes, in up to 4K with scriptwriting included. For larger campaigns, the Enterprise plan is built around your volume. Prices are before tax, and you can cancel anytime.`,
      },
      faq: [
        { q: "Can an AI commercial run on TV?", a: "Yes. We deliver finished files ready for TV. Every station and platform has its own delivery requirements, so send us the spec sheet with your brief and we prepare the file to match it." },
        { q: "How long does it take to make an AI commercial?", a: "Most are delivered in 3-10 days, depending on the length and how complex the scenes are. If you have an air date, put it in the brief." },
        { q: "Will my product look like the real one?", a: "Yes. We work from your product photos, logo and brand colors, and you check the result before the final files are delivered." },
        { q: "Do I have to say that the ad was made with AI?", a: "Sometimes. Some platforms ask for a label on realistic AI content, and some US states, New York among them, have rules for ads that use AI performers. The advertiser is responsible for the disclosure, so check the rules for the places where your ad will run." },
        { q: "Can you make a shorter version or a vertical one?", a: "Yes. Each video comes in one aspect ratio and length of your choice. A vertical or a shorter one is made as another version and uses video time from your plan." },
      ],
    },
    corporate: {
      name: "Corporate Videos",
      tagline: "Brand films, presentations and internal video",
      metaTitle: "AI Corporate Video Production Company | Keplerbay",
      metaDescription: `Corporate video production without a film crew: company presentations, brand films, investor and event videos made with AI. Plans from ${LOCAL}/month.`,
      h1: { lead: "Corporate video", accent: "production" },
      intro: [
        "Corporate videos made without pulling your team away from work for a day of filming: company presentations, brand films and event openers.",
        "Corporate video often stalls on logistics: an office to prepare, executives to schedule, a crew to bring in. We work from your brief, your brand and your message, so the only thing you schedule is the approval.",
        "When the facts change, the video can change with them. For a new figure or a new product, we edit the scenes that changed and nobody has to film again.",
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
      fits: {
        individual: { plan: "pro", why: "A one-minute company film each month, enough for a founder, a consultant or a small studio." },
        business: { plan: "local", why: "One clear 90-second film a month for the website, a pitch or a trade show screen." },
      },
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
      metaDescription: `AI video ads for Instagram Reels, TikTok, YouTube Shorts and Facebook, made by our AI agents and our team. Voiceover included. Plans from ${LOCAL}/month.`,
      h1: { lead: "Social media", accent: "video ads" },
      intro: [
        "Short video ads for Reels, TikTok and Shorts, made by a production team and delivered every month, so your campaigns always have something new to run.",
        "Ads on social media wear out fast. People see the same video a few times and stop noticing it, and the cost per result climbs. The answer is a steady supply of new ads, which is hard to get from filming.",
        "With a monthly plan you decide where the seconds go: one longer story, or several short ads with a different opening in each.",
      ],
      useCases: {
        title: "What works well on social",
        items: [
          "Several openings for one ad, to find the first three seconds that hold people",
          "Vertical 9:16 ads for Reels, TikTok, Stories and Shorts",
          "Offers, launches and seasonal campaigns with a fixed date",
          "Local businesses that want to look like a national brand",
          "Ads for people who already visited your site, each answering one question or one doubt",
        ],
      },
      examples: { title: "Social ads we have made", text: "Vertical ads for products, services, apps and local businesses. Open any film to watch it with sound." },
      fits: {
        individual: { plan: "creator", why: "About two 20-second ads a month, enough for a solo seller to keep one campaign fresh." },
        business: { plan: "local", why: "Six 15-second ads a month, enough to replace the ones people have stopped noticing." },
      },
      price: {
        q: "How much do social media video ads cost?",
        a: `The Local plan is ${LOCAL} a month for 1.5 minutes of finished video: six 15-second ads, for example. The Brand plan is ${BRAND} a month for 3 minutes, or twelve 15-second ads. Both include commercial use. Ad spend on the platforms is separate, and prices are before tax.`,
      },
      faq: [
        { q: "Do you also run the ad campaigns?", a: "No. We make the videos, and you or your marketing team run them. You get finished files that are ready to upload to each platform." },
        { q: "Which size do I need for Reels, TikTok and Shorts?", a: "Vertical 9:16 for all three. For the Facebook and Instagram feed, 4:5 or 1:1 takes up more of the screen than a wide video. You choose one aspect ratio for each video." },
        { q: "How long should a social media ad be?", a: "For most offers, 10 to 30 seconds is enough. The opening matters more than the length, so the product or the problem should be on screen in the first three seconds." },
        { q: "Are subtitles included?", a: "Yes, on both Business plans, along with a voiceover. Many people watch social video with the sound off, so we treat subtitles as part of the ad." },
        { q: "Can you make ads that look like a creator filmed them?", a: "Yes, we make creator-style ads with AI presenters. An AI presenter cannot be shown as a real customer giving a real review, because US advertising rules do not allow that. In our ads the presenter shows and explains the product, and never claims to be a customer." },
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
        title: "Where product videos help you sell",
        items: [
          "Product pages on Shopify, Amazon and your own store",
          "A launch, before the first batch has left the factory",
          "Showing how a product works, opens, pours or fits together",
          "Paid ads built around the product itself",
          "A whole range presented in one matching style",
        ],
      },
      examples: { title: "Product videos we have made", text: "Electronics, cookware and repair services. Open any film to watch it with sound." },
      fits: {
        individual: { plan: "personal", why: "One product video, ordered once. A good start for a single best seller." },
        business: { plan: "local", why: "Videos for your best sellers, added month by month: six 15-second or three 30-second films." },
      },
      price: {
        q: "How much does a product video cost?",
        a: `With the Local plan, ${LOCAL} a month covers 1.5 minutes of finished video: four 20-second product videos, with time left for a short teaser. The Brand plan is ${BRAND} a month for 3 minutes in up to 4K. For a large catalog, the Enterprise plan is built around your volume. Prices are before tax.`,
      },
      faq: [
        { q: "What do you need from me to make a product video?", a: "Clear photos from several angles, your logo, and any detail that must not change, such as a label, a color or a texture. If the product moves or has parts, a short phone video of it helps." },
        { q: "Do I have to send you the product?", a: "No. We work from photos and drawings, so nothing is shipped. That also means we can start before the product is in stock." },
        { q: "Will the label and the colors be exact?", a: "We compare every scene with your photos. If a label, a logo or a color is off because of us, the fix is free and does not count as a revision." },
        { q: "Can I use the videos on Amazon and Shopify?", a: "Yes. Every plan includes commercial use. Tell us where the video will be uploaded and we deliver it in the right aspect ratio. Amazon also has content rules for listing videos, so check them before we write the script." },
        { q: "Can you make videos for a whole catalog?", a: "Yes. We agree one style on the first product, then repeat it across the range, so the whole store looks like one brand." },
      ],
    },
    explainerVideos: {
      name: "Animated Explainer Videos",
      tagline: "For software, startups and complex products",
      metaTitle: "Animated Explainer Video Company | Keplerbay",
      metaDescription: `Animated explainer videos for software, startups and technical products: script, animation, voiceover and subtitles by one team. Plans from ${LOCAL}/month.`,
      h1: { lead: "Animated explainer", accent: "videos" },
      intro: [
        "Your product explained in about a minute, in plain words and clear pictures, so people understand it the first time they see it.",
        "Most products are explained by the people who built them, with every detail and every exception. An explainer does the opposite. It keeps to one problem, one solution and one reason to act.",
        "We can animate it, show it in realistic scenes, or mix the two. A 3D view of a machine's insides can sit next to a street, an office or a data center.",
      ],
      useCases: {
        title: "When you need an explainer video",
        items: [
          "The top of a website or landing page, where visitors decide to stay or leave",
          "A software product or an app with nothing physical to show",
          "How a technology works inside, where no camera can go",
          "Sales emails and demos, so every prospect hears the same clear story",
          "Investor meetings and crowdfunding pages",
        ],
      },
      examples: { title: "Explainers we have made", text: "Two films for Iceheart, a company that stores cooling in ice: the full explanation in under three minutes and a 24-second version. Under them, four vertical what-if explainers of our own. Open any film to watch it with sound." },
      fits: {
        individual: { plan: "pro", why: "One minute a month covers a 60-second explainer, with sound design and color grading." },
        business: { plan: "local", why: "A 60 to 90 second explainer for the home page, made within one month of the plan." },
      },
      price: {
        q: "How much does an animated explainer video cost?",
        a: `On the Local plan, ${LOCAL} a month covers 1.5 minutes of finished video: one 90-second explainer, or a 60-second one and a 30-second version for ads. The Brand plan is ${BRAND} a month for 3 minutes and includes the scriptwriting, which matters most in an explainer. Prices are before tax.`,
      },
      faq: [
        { q: "How long should an explainer video be?", a: "Between 60 and 90 seconds for a website. That is roughly 150 to 220 spoken words, which is enough for one problem and one solution. If you need more than that, two short videos usually work better than one long one." },
        { q: "Who writes the script?", a: "You can send your own, or we write it. Scriptwriting is included in the Brand plan and is an add-on to Local. Either way you approve the words before we animate anything, because changing a sentence is easy and changing a finished scene is not." },
        { q: "Which animation styles can you make?", a: "Flat 2D motion graphics, 3D objects and characters, realistic scenes, or a mix. Send us two or three videos you like with your brief and we match the direction to your brand." },
        { q: "Can you show our real app or software?", a: "Yes. Send screenshots or a screen recording and we build them into the film. If the interface is about to change, tell us, so we show it in a way that will not look old in a month." },
        { q: "Can the video be updated when our product changes?", a: "Yes. We replace the scenes that changed and keep the rest. New scenes use video time from your plan." },
      ],
    },
    launchVideos: {
      name: "Product Launch Videos",
      tagline: "For new products, apps and features",
      metaTitle: "Product Launch Video Production | Keplerbay",
      metaDescription: `Product launch videos for startups, apps and consumer brands: one launch film plus teasers and short versions for social media. Plans from ${LOCAL}/month.`,
      h1: { lead: "Product launch", accent: "videos" },
      intro: [
        "You launch once. We make the film that opens the day, and the teasers and short versions that keep people talking about it afterwards.",
        "A launch video has to make a stranger understand what is new, and want it, in about a minute. We start from that one sentence and build the pictures around it.",
        "The product does not have to be finished. While your team is still working on it, we work from designs, screenshots and prototypes, and replace the last details before the date.",
      ],
      useCases: {
        title: "What a launch usually needs",
        items: [
          "The main film for the website, the keynote or the press page",
          "A teaser for the week before, which shows little and promises a lot",
          "A short version for LinkedIn, X and Product Hunt on the day itself",
          "A video for a Kickstarter or another crowdfunding page",
          "Small films for the features you release later in the year",
        ],
      },
      examples: { title: "Product launch videos we have made", text: "A sample launch film for a software product, and our film for iSupport. Open either one to watch it with sound." },
      fits: {
        individual: { plan: "pro", why: "A one-minute launch film for a solo founder or a creator with a product of their own." },
        business: { plan: "brand", why: "The launch film in up to 4K and a short version for each channel, with the scripts written by us." },
      },
      price: {
        q: "How much does a product launch video cost?",
        a: `One month on the Local plan is ${LOCAL} for 1.5 minutes of finished video, which fits a one-minute film and two short teasers. One month on the Brand plan is ${BRAND} for 3 minutes, with scriptwriting and up to 4K. You can take a plan for the launch and cancel it afterwards. Prices are before tax.`,
      },
      faq: [
        { q: "How long before the launch should I order?", a: "Three to four weeks is comfortable. Production takes 3-10 days, and the rest of the time goes to agreeing the script and to your changes. If the date is closer than that, say so in the brief and we will tell you what is realistic." },
        { q: "How long should a launch video be?", a: "About 45 to 90 seconds for the main film and 10 to 20 seconds for a teaser. If there are five new features, show the most important one well and mention the rest." },
        { q: "Can you make the video before the product is ready?", a: "Yes. Send what you have: renderings, interface designs, screenshots or photos of a prototype. We show only what the product will really do, because a launch film that promises too much causes problems later." },
        { q: "Is our launch safe with you before the announcement?", a: "Your files stay in private storage and you receive the film through your own account. If you need a non-disclosure agreement, send it to us by email before you share any details." },
        { q: "What is the difference between a launch video and an explainer?", a: "A launch video makes people care that something new exists. An explainer makes them understand how it works. Many companies use the first on launch day and keep the second on the website for years." },
      ],
    },
    brandMascots: {
      name: "Brand Mascots",
      tagline: "A character that speaks for your brand",
      metaTitle: "Animated Brand Mascots & Mascot Videos | Keplerbay",
      metaDescription: `We create your brand mascot and bring it to life in videos: one animated character for your ads, website and social media. Plans from ${LOCAL}/month.`,
      h1: { lead: "Animated", accent: "brand mascots" },
      intro: [
        "A character of your own, designed for your brand and brought to life in video. People remember a character more easily than a slogan.",
        "A mascot used to mean a costume, or months of 3D animation for every new scene. We create the character once, agree every detail with you, and then put it in as many stories as you need.",
        "It never gets older, never leaves for a competitor and is free on any date. The more often people see it, the more the character is worth to you.",
      ],
      useCases: {
        title: "What a mascot can do for you",
        items: [
          "Present every offer, so your ads are recognized before the logo appears",
          "Explain a service that people find boring or complicated, like insurance",
          "Welcome visitors to a resort, a park, a store or an event",
          "Give a team, a school or a local business a friendly face",
          "Bring an existing mascot or a drawn logo character to life on screen",
        ],
      },
      examples: { title: "A brand mascot at work", text: "A friendly mountain creature welcomes guests to a ski resort: on the slope, on the chairlift, by the fire. It is the same character in every scene." },
      fits: {
        individual: { plan: "creator", why: "Two 20-second videos a month in which your character speaks to your followers." },
        business: { plan: "brand", why: "A mascot with its own stories every month, with the script for each episode included." },
      },
      price: {
        q: "How much does an animated mascot cost?",
        a: `The character is made as part of your video plan. Local is ${LOCAL} a month for 1.5 minutes of finished video, such as four 20-second scenes with your mascot. Brand is ${BRAND} a month for 3 minutes, including the scripts and delivery in up to 4K. You can continue with the same character every month. Prices are before tax.`,
      },
      faq: [
        { q: "We already have a mascot. Can you animate it?", a: "Yes. Send the artwork you have, ideally from several sides, and photos of the costume if there is one. We rebuild it for video and you approve the look before we make any scenes." },
        { q: "Will the character look the same in every video?", a: "Yes. We fix the face, the body, the colors and the clothes at the start, and check every scene against that." },
        { q: "Can the mascot talk?", a: "Yes. It can speak with a voice you choose, or say nothing and act with movement and expression. A silent character works in every language." },
        { q: "Should our mascot be realistic or a cartoon?", a: "It depends on where people will meet it. A realistic creature stands out in an ad with real places. A 3D cartoon suits apps, children's products and friendly services. Send two or three characters you like and we suggest a direction." },
        { q: "Can I register the mascot as a trademark?", a: "Often, if it is distinctive and you use it in your business. Copyright in images made with AI is limited in the US, so a trademark matters more here. Ask a trademark attorney before you build a campaign on the character." },
      ],
    },
    motionGraphics: {
      name: "Motion Graphics",
      tagline: "Animated logos, titles and data",
      metaTitle: "Motion Graphics & Logo Animation Services | Keplerbay",
      metaDescription: `Motion graphics for brands: logo animation, titles, animated data and screen loops, designed in your colors and fonts. Delivered in 3-10 days, from ${LOCAL}/month.`,
      h1: { lead: "Motion graphics", accent: "and logo animation" },
      intro: [
        "Your logo, your words and your numbers, set in motion. Animated design for ads, presentations and screens, in your own colors and fonts.",
        "Not every message needs actors or a story. A price, a date, a chart or a name can hold attention by itself when it moves well and at the right moment.",
        "Good motion design also makes everything else look more expensive. The same intro, titles and transitions on every video tell people at once whose video it is.",
      ],
      useCases: {
        title: "What we animate",
        items: [
          "A logo, as an opening or a closing for all your videos",
          "Titles, captions and name tags in your brand's style",
          "Charts, results and reports that people would never read as a table",
          "Loops for trade show screens, lobbies, menus and LED walls",
          "Text-only ads for an offer, an event or a countdown",
        ],
      },
      examples: { title: "Motion graphics we have made", text: "Keplerbay in 30 seconds: animated type, our planet logo and a storyboard that turns into a finished ad. Open the film to watch it at full size." },
      fits: {
        individual: { plan: "creator", why: "40 seconds a month covers an animated logo, an intro and an outro for your channel." },
        business: { plan: "local", why: "An animated logo, an intro and an outro, and time left for two short ads." },
      },
      price: {
        q: "How much do motion graphics cost?",
        a: `You pay for the finished seconds of video, and design hours are not billed. The Local plan costs ${LOCAL} a month and gives you 1.5 minutes, while a logo animation usually takes 5 to 10 seconds of that. The Brand plan costs ${BRAND} a month for 3 minutes in up to 4K. Larger packages for events or channels go on the Enterprise plan. Prices are before tax.`,
      },
      faq: [
        { q: "What files do you need to animate our logo?", a: "A vector file is best: SVG, AI, EPS or PDF. If you only have a PNG or a JPG, send the largest one. Your brand guidelines and font names help us match everything else." },
        { q: "Will our logo stay exactly as it is?", a: "Yes. The animation can bring it on screen in any way you like, but it always ends as your approved logo, with the right shape, colors and spacing." },
        { q: "Can I get the animation with a transparent background?", a: "Tell us in the brief if your editor needs to place it over other videos, and which software they use. We then confirm the right file type before we start." },
        { q: "What is the difference between motion graphics and animation?", a: "Motion graphics move design: letters, shapes, logos and data. Animation usually tells a story with characters. If you need to explain a product from start to finish, an explainer video is the better choice." },
        { q: "Can you animate figures from our report?", a: "Yes. Send the spreadsheet or the report and mark the numbers that matter. We build the charts from your figures, and you check every number before delivery." },
      ],
    },
    ugcAds: {
      name: "AI UGC Ads",
      tagline: "Creator-style ads with AI presenters",
      metaTitle: "AI UGC Ads & AI Avatar Videos for Brands | Keplerbay",
      metaDescription: `AI UGC ads made for you by a production team: creator-style videos with AI presenters for TikTok, Reels and Meta. Plans from ${LOCAL}/month.`,
      h1: { lead: "AI UGC ads", accent: "for your brand" },
      intro: [
        "AI UGC ads look like a person talking to their phone. An AI presenter shows your product, and you never have to find, brief or pay a creator.",
        "AI UGC apps give you an avatar and leave the rest to you. Here a team chooses the presenter, writes the opening line, directs each scene and edits the result, so you receive a finished ad.",
        "The same presenter can come back next month. Your brand gets a familiar face that is always available and always looks the same.",
      ],
      useCases: {
        title: "Where creator-style ads fit best",
        items: [
          "Skincare, food, gadgets and anything that is easier to show than to describe",
          "Testing five opening lines for one product before you spend more on ads",
          "A steady AI spokesperson for tips, how-tos and product news",
          "Unboxing and first-look scenes, before you have samples to send out",
          "One ad with different presenters for different audiences",
        ],
      },
      examples: { title: "What AI UGC looks like", text: "A skincare demo shot like a bathroom selfie, and a vertical ad for Together Local with people speaking to the camera. Open a film to watch it with sound." },
      fits: {
        individual: { plan: "pro", why: "Four 15-second ads a month, enough to test a few openings on one product." },
        business: { plan: "brand", why: "Twelve 15-second ads a month with the scripts included, and three rounds of revisions on each." },
      },
      price: {
        q: "How much do AI UGC ads cost?",
        a: `A month on the Local plan is ${LOCAL} and gives you 1.5 minutes of finished video, or six 15-second ads. The Brand plan is ${BRAND} for 3 minutes, which makes twelve, with the scripts written for you. There are no creator fees and no usage rights to renew. Prices are before tax.`,
      },
      faq: [
        { q: "What is AI UGC?", a: "UGC stands for user-generated content: the casual videos people film on their own phones. AI UGC borrows that style for ads, but the person on screen is generated by AI and the script is written for your brand." },
        { q: "Is it legal to use an AI person in an ad?", a: "Yes, as long as the ad is honest. In the US an AI presenter can show and explain a product, but may not pose as a real customer with a personal experience. Some platforms and some states also require a label on ads with AI people. The advertiser is responsible for that label." },
        { q: "Can I choose how the AI presenter looks and sounds?", a: "Yes. Describe the age, the style, the setting and the voice in your brief. We can also build one presenter for your brand and use the same face in every video." },
        { q: "Can you make an AI avatar of me or my founder?", a: "Yes, with that person's written permission. Send clear photos and tell us where the videos will run. We do not make videos of real people who have not agreed to it." },
        { q: "How is this different from an AI UGC generator?", a: "With a generator you write the prompt, pick the avatar, fix the mistakes and edit the clips yourself. Here you send a brief and get a finished ad with voiceover, subtitles and sound. If you enjoy making the videos, use a tool. If you only want the ads, use us." },
      ],
    },
    realEstate: {
      name: "Real Estate Videos",
      tagline: "For developers, brokerages and builders",
      metaTitle: "Real Estate Video Production with AI | Keplerbay",
      metaDescription: `Real estate marketing videos for developers, brokerages and builders: show a property before it is built, from plans and renderings. Plans from ${LOCAL}/month.`,
      h1: { lead: "Real estate", accent: "video production" },
      intro: [
        "Show buyers the finished building while the site is still empty. We turn your plans, renderings and photos into a real estate video they can picture themselves in.",
        "A rendering shows a room. A film shows a morning in it: the light coming in, the coffee on the counter, the walk to the park. That is what people buy when there is nothing to visit yet.",
        "For properties that already stand, we work from your photos and footage. We can add what one shoot could not catch, such as another season, an evening view or the next phase of the project.",
      ],
      useCases: {
        title: "What property teams use them for",
        items: [
          "Selling homes before construction starts or while it is under way",
          "A launch film for a new development, with short versions for social media",
          "Raising money: showing investors and city officials the finished place",
          "Screens in the sales office and at property shows",
          "A brand film for a brokerage, a builder or a property manager",
        ],
      },
      examples: { title: "Real estate videos", text: "A launch film for a new residence, two films for estate agents and a film for a new building. Open any film to watch it with sound." },
      fits: {
        individual: { plan: "personal", why: "One short film for a single listing, ordered once with no subscription." },
        business: { plan: "local", why: "A short film for one property each month, plus a few vertical clips for social media." },
      },
      price: {
        q: "How much does a real estate video cost?",
        a: `The Local plan costs ${LOCAL} a month for 1.5 minutes of finished video, such as a one-minute property film and two 15-second clips. The Brand plan costs ${BRAND} a month for 3 minutes, in up to 4K and with the script written for you. Several developments at once are planned on the Enterprise plan. Prices are before tax.`,
      },
      faq: [
        { q: "What do you need to show a building that does not exist yet?", a: "Renderings, floor plans, elevations and a list of the materials. The more of these you have, the closer the film is to the real building. If you only have drawings, tell us and we start by agreeing the look." },
        { q: "Can I use an AI video in a property listing?", a: "Often, but check first. Multiple listing services have their own rules on edited images and video. Some states, California among them, require a disclosure when a property picture has been digitally altered. For an unbuilt home, say clearly that the film is an artist's impression." },
        { q: "I have one house to list. Is this right for me?", a: "Probably not for an ordinary listing. An app that animates your photos is cheaper and quicker. Our films make sense for a new development, a high-end property, or a brand film you will use for years." },
        { q: "Can you combine real drone footage with AI scenes?", a: "Yes. Send the original files. We can place the future building in the real surroundings, or continue from a real shot into rooms that are not finished." },
        { q: "What if the design changes after the film is made?", a: "We change the scenes that show it and keep the others. That uses video time from your plan for the new scenes only." },
      ],
    },
    musicVideos: {
      name: "Music Videos",
      tagline: "For artists, labels and brands with a song",
      metaTitle: "AI Music Video Production for Artists | Keplerbay",
      metaDescription: "Music video production with AI: a full video, a visualizer or vertical clips for your release, made by our AI agents and our team, delivered in 3-10 days.",
      h1: { lead: "Music video", accent: "production" },
      intro: [
        "A music video built around your track, with a world, a story and a look of its own. Created by our AI agents and cut to the beat, with our team guiding the work.",
        "Most songs never get a proper video, because one day with a crew can cost more than the recording did. Without the crew, you can choose the video by what suits the song, and the cost of filming matters much less.",
        "We follow the song. Tell us what it is about, send the lyrics and a few references, and we come back with an idea before we make a single scene.",
      ],
      useCases: {
        title: "What artists and labels order",
        items: [
          "A full video for the lead single",
          "Looping visualizers for YouTube and streaming platforms",
          "Vertical clips to tease a release on TikTok, Reels and Shorts",
          "Animated videos for children's songs and characters",
          "Screens and backdrops for a tour or a live show",
        ],
      },
      examples: { title: "What an AI music video can look like", text: "A short performance scene made entirely with AI: the singer, the band, the crowd and the light." },
      fits: {
        individual: { plan: "pro", why: "Teasers, a looping visualizer or a one-minute performance clip for your own release." },
        business: { plan: "brand", why: "Three minutes of finished video a month, which is a full music video for most songs." },
      },
      price: {
        q: "How much does a music video cost?",
        a: `It depends on the length of the song. The Brand plan is ${BRAND} a month for 3 minutes of finished video, which covers most songs from start to finish. The Local plan is ${LOCAL} a month for 1.5 minutes, enough for a visualizer and a set of vertical clips. Independent artists can also look at the Individual plans on the pricing page. Prices are before tax.`,
      },
      faq: [
        { q: "Can I appear in the video myself?", a: "Yes. Send clear photos from several angles and we create scenes with your likeness. We need written permission from every person who appears, including the members of a band." },
        { q: "Can the singer's lips match the vocals?", a: "Yes, in the scenes where the singer is seen performing. It looks best in medium and close shots, so we plan those for the lines that matter most." },
        { q: "Who owns the video and the song?", a: "The song stays yours, and the finished video is yours too. You confirm that you hold the rights to the track, or have permission to use it, when you send it to us." },
        { q: "Can I publish an AI music video on YouTube?", a: "Yes. YouTube accepts AI-made videos and asks you to mark realistic AI content when you upload. Music distributors have their own rules, so check yours before the release date." },
        { q: "How early should I order before a release?", a: "Delivery takes 3-10 days depending on the length and the scenes. Allow two to three weeks before the release, so there is time to agree the idea and for changes." },
      ],
    },
    // Trend videos (28-12-2026). Search topic: "viral ai videos" (210 a month in the US), "ai video trends" (110) and
    // "trend video" (1,300, mostly people looking for what is trending). No page had it.
    trendVideos: {
      name: "Trend Videos",
      tagline: "For brands and creators who want to join a trend while it is hot",
      metaTitle: "Viral AI Trend Videos for Brands & Creators | Keplerbay",
      metaDescription: "AI trend videos for TikTok, Reels and Shorts: Neanderthals and mummies in modern life, what-if explainers and the next viral format, in 3-10 days.",
      h1: { lead: "Viral AI", accent: "trend videos" },
      intro: [
        "Every few weeks a new kind of AI video fills TikTok, Reels and Shorts. We make that format for your brand or channel while people are still watching it. Created by our AI agents, with our team guiding the work.",
        "A trend moves fast, and learning how each new format is made takes time most teams do not have. We make these formats ourselves and test them before we offer them, so your video can go out while the trend is still growing.",
        "Tell us which trend you want to join and what you want people to remember. We write the idea around your product or message and send it to you before we make a scene.",
      ],
      useCases: {
        title: "Trends we have made and tested",
        items: [
          "Neanderthals in modern life: a haircut, a queue for the club, a leaf blower in the ice age",
          "Mummies on a night out in ancient Egypt: the barber, the bar and the limousine",
          "What-if explainers: one question answered in pictures, in under a minute",
          "The same character in a series, so viewers come back for the next part",
          "A trend format with your product or message placed inside the story",
        ],
      },
      examples: { title: "Trend videos we have made", text: "Neanderthals and mummies in modern life, a battle and four what-if explainers. Open any film to watch it with sound." },
      fits: {
        individual: { plan: "creator", why: "Two 20-second trend videos a month, enough to keep a channel in the conversation." },
        business: { plan: "local", why: "Enough video each month to join a trend with several versions while it is still growing." },
      },
      price: {
        q: "How much does a trend video cost?",
        a: `Trend videos are short, so a plan goes a long way. The Local plan is ${LOCAL} a month for 1.5 minutes of finished video, which is four or more trend videos. The Brand plan is ${BRAND} a month for 3 minutes. Creators can also look at the Individual plans on the pricing page.`,
      },
      faq: [
        { q: "How fast can you deliver a trend video?", a: "Delivery takes 3-10 days depending on the length and the scenes. Short trend formats are usually at the faster end. Tell us the date you need and we plan around it." },
        { q: "Can you put my product or brand in the video?", a: "Yes. We write the idea so your product or message is part of the story. Send photos of the product and your brand guidelines with the brief." },
        { q: "What if a new trend appears that is not on this page?", a: "Send us a link to an example. We study how the format is made, tell you if we can make it and what it needs, and then produce your version." },
        { q: "Will my video go viral?", a: "Nobody can promise that. What we can do is make the format well, with a clear idea in the first seconds, and deliver it while the trend is still growing." },
        { q: "Do I need to mark the video as AI-made?", a: "TikTok, Instagram and YouTube ask you to label realistic AI content when you upload. We tell you when a video needs the label." },
      ],
    },
    shortDramas: {
      name: "Short Films & Dramas",
      tagline: "For writers, creators and brands with a story to tell",
      metaTitle: "AI Short Drama & Short Film Production | Keplerbay",
      metaDescription: "AI short dramas and short films made from your script: vertical episodes for drama apps and social channels, or a wide cinematic film. Delivered in 3-10 days.",
      h1: { lead: "AI short dramas", accent: "and short films" },
      intro: [
        "Your script becomes a finished short drama or short film: characters, locations, voices, music and the edit. Created by our AI agents, with our team guiding the work.",
        "A drama lives on its characters. Keeping the same faces, voices and costumes from the first scene to the last, and from one episode to the next, is the hard part of making drama with AI. It is where our agents and our team put most of their work.",
        "The setting is free. A palace, a battlefield or a city that no longer exists costs the same to show as a kitchen. You send the script or the idea, and the story is agreed with you before a scene is made.",
      ],
      useCases: {
        title: "What people order",
        items: [
          "Vertical drama episodes of one to two minutes for short drama apps, TikTok, Reels and Shorts",
          "A pilot episode to test a story before the whole series is made",
          "A wide short film for YouTube or a festival entry",
          "Historical, fantasy and science fiction stories that would cost too much to film",
          "A branded story where the product is part of the plot",
        ],
      },
      examples: { title: "Short films we have made", text: "\"The Emperor Is Dead\", a five-minute fantasy film. Open it to watch it with sound." },
      fits: {
        individual: { plan: "pro", why: "A minute a month, finished with sound design and color grading: one episode or one key scene each month." },
        business: { plan: "brand", why: "Three minutes a month in up to 4K with the scripts written for you: a pilot, or two episodes a month." },
      },
      price: {
        q: "How much does an AI short drama cost?",
        a: `The price follows the length of the finished film. The Local plan is ${LOCAL} a month for 1.5 minutes of finished video, which is about one episode. The Brand plan is ${BRAND} a month for 3 minutes, in up to 4K with scriptwriting included: two episodes, or one short film. A full series or a longer film is planned on the Enterprise plan, around its length and its schedule. Prices are before tax.`,
      },
      faq: [
        { q: "Can you keep the same characters in every episode?", a: "Yes. Each character is built once, with a face, a voice and a wardrobe, and that reference is used in every scene and every episode." },
        { q: "Do I need a finished script?", a: "A finished script is the fastest start. If you have an idea, an outline or a chapter of your own book, we can write the script from it. Scriptwriting is included in the Brand plan and is an add-on on the other plans." },
        { q: "How long can an episode or a film be?", a: "Episodes for drama apps and social channels usually run one to two minutes, and a short film a few minutes. A longer story is made in parts and planned on the Enterprise plan." },
        { q: "Can I get a vertical version and a wide one?", a: "Yes. You choose one aspect ratio for each film. A second one, vertical for apps or wide for YouTube, is made as its own version and uses video time from your plan." },
        { q: "Who owns the film?", a: "You do. The film and its files are yours, and every plan includes commercial use, so you can publish it on channels and apps that pay you. In the US, work made fully with AI may have limited copyright protection, so ask a lawyer if that matters for your release." },
        { q: "Do I have to say the film was made with AI?", a: "Most video platforms ask you to label realistic AI content when you upload it, and drama apps have their own rules. Check the rules of each place where the film will be shown." },
      ],
    },
    bookTrailers: {
      name: "Book Trailers",
      tagline: "For authors and publishers with a book to launch",
      metaTitle: "AI Book Trailers for Authors & Publishers | Keplerbay",
      metaDescription: "Cinematic book trailers made from your own story: the world, the characters and the hook in 30-60 seconds, for your launch, Amazon and social media.",
      h1: { lead: "Cinematic", accent: "book trailers" },
      intro: [
        "A trailer that shows your book the way a film studio would: its world, its characters and the question that makes a reader open the first page. Created by our AI agents, with our team guiding the work.",
        "Many book trailers are built from stock footage and a title card. Yours is made from your own story: the scenes, the faces and the places come from your pages.",
        "Send us the blurb, the cover and the scenes you want readers to see. You can write the trailer's script yourself or have us write it, and the trailer goes into production once you are happy with the script.",
      ],
      useCases: {
        title: "Where authors use a book trailer",
        items: [
          "Launch week: your website, your newsletter and your social channels",
          "Your Amazon author page",
          "Vertical cuts for BookTok, Reels and Shorts",
          "Ads on Facebook, Instagram and YouTube",
          "A cover reveal, a pre-order or a crowdfunding campaign",
        ],
      },
      examples: { title: "Book trailers we have made", text: "Trailers for two books: \"The Red Glow\" and \"P.I.A.\". Open either one to watch it with sound." },
      fits: {
        individual: { plan: "personal", why: "One trailer, one payment: a single video for your launch, priced by its length." },
        business: { plan: "local", why: "For publishers and authors with several titles: a 60-second trailer and two short vertical cuts each month." },
      },
      price: {
        q: "How much does a book trailer cost?",
        a: `One trailer is a one-time order: you pay once, and the price follows the trailer's length. The pricing page shows it for every length. Publishers and authors with several books use a plan. Local is ${LOCAL} a month for 1.5 minutes of finished video, for example a 60-second trailer and two short vertical cuts. Brand is ${BRAND} a month for 3 minutes, in up to 4K with scriptwriting included. Prices are before tax.`,
      },
      faq: [
        { q: "How long should a book trailer be?", a: "Most run 30 to 60 seconds. Shorter cuts of 15 to 20 seconds are common for ads and for TikTok, Reels and Shorts." },
        { q: "Do you need to read the whole book?", a: "No. The blurb, the cover, a description of the main characters and the scenes you want to show are enough. A chapter or two helps us match the tone." },
        { q: "Can the characters look the way I imagine them?", a: "Yes. Describe them or send reference pictures, and tell us what the cover shows. You watch the trailer in your account and can ask for changes within your plan's revisions." },
        { q: "Will the trailer show my cover and where to buy the book?", a: "Yes. The trailer can end on your cover, the title, your name and a line you choose, such as the release date or where to buy the book." },
        { q: "Can you make a trailer for a book that is not published yet?", a: "Yes. A trailer is often part of a cover reveal or a pre-order campaign. A manuscript and a draft cover are enough to start." },
        { q: "Who owns the trailer, and do I need the rights to the book?", a: "The trailer is yours to use anywhere. Because it is made from the book's story, you need to be its author or publisher, or to have the rights holder's permission." },
      ],
    },
  } satisfies Record<VideoTypeKey, VideoTypeCopy>,
};
