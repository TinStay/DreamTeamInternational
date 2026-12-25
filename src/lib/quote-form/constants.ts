/**
 * Quote form (multi-step "request a quote" on the home page) — option
 * definitions and limits, shared by the step components and `/api/quote`.
 *
 * Labels live in the i18n dictionaries (`quoteForm.*`); this file only holds
 * the stable option keys, their icons, and numeric/config constants, so the
 * catalogue can change without touching the step components.
 */
import type { ComponentType } from "react";
import {
  IconAd2,
  IconBadge2k,
  IconBadge4k,
  IconBadgeHd,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTiktok,
  IconBrandYoutube,
  IconBrush,
  IconBuildingStore,
  IconCamera,
  IconCircle,
  IconCrop11,
  IconCrop169,
  IconCropLandscape,
  IconCropPortrait,
  IconCube,
  IconCube3dSphere,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconDeviceTv,
  IconDots,
  IconFileCheck,
  IconFileSpreadsheet,
  IconFileText,
  IconInfinity,
  IconMicrophone,
  IconMicrophoneOff,
  IconMoodHappy,
  IconMoodSmile,
  IconPalette,
  IconPencil,
  IconPhoto,
  IconPlayerPlay,
  IconPrinter,
  IconRectangleVertical,
  IconRocket,
  IconRun,
  IconSchool,
  IconShieldCheck,
  IconShirt,
  IconShoppingCart,
  IconSparkles,
  IconSpeakerphone,
  IconStack,
  IconStack2,
  IconStack3,
  IconSquare,
  IconSticker,
  IconUsers,
  IconVideo,
  IconWorld,
} from "@tabler/icons-react";

export type QuoteOptionIcon = ComponentType<{ className?: string }>;

export type QuoteOption<K extends string> = {
  key: K;
  icon: QuoteOptionIcon;
};

/**
 * Services the wizard can quote — keys match `SERVICE_ICONS` in
 * `src/lib/services/constants.ts` (the service cards on the first step).
 */
export const QUOTE_SERVICES = ["video", "images", "mascot", "automation"] as const;
export type QuoteServiceKey = (typeof QUOTE_SERVICES)[number];
export const QUOTE_SERVICE_OPTIONS = QUOTE_SERVICES.map((key) => ({ key }));

/** Video flow — one entry per step component in `src/components/quote-form/steps`. */
export const QUOTE_STEPS = ["script", "goal", "video", "details", "contact"] as const;

/**
 * Steps after the service pick, per service. Every flow ends on the shared
 * `contact` step; the wizard prepends the `service` step itself.
 */
export const QUOTE_FLOWS = {
  video: QUOTE_STEPS,
  images: ["imagesSpecs", "imagesBrief", "imagesTiming", "contact"],
  mascot: ["mascotStyle", "mascotBrief", "mascotTiming", "contact"],
  automation: ["automationScope", "automationBrief", "automationTiming", "contact"],
} as const satisfies Record<QuoteServiceKey, readonly string[]>;
export type QuoteStepKey = "service" | (typeof QUOTE_FLOWS)[QuoteServiceKey][number];

/** The wizard's step list for the chosen service (`service` alone until one is picked). */
export function quoteStepsFor(service: QuoteServiceKey | ""): readonly QuoteStepKey[] {
  return service ? ["service", ...QUOTE_FLOWS[service]] : ["service"];
}

/** „Имате ли готов сюжет?“ */
export const SCRIPT_OPTIONS = [
  { key: "ready", icon: IconFileCheck },
  { key: "none", icon: IconPencil },
] as const satisfies readonly QuoteOption<string>[];
export type ScriptOptionKey = (typeof SCRIPT_OPTIONS)[number]["key"];

/** „Каква е основната цел?“ */
export const GOAL_OPTIONS = [
  { key: "sales", icon: IconShoppingCart },
  { key: "awareness", icon: IconSpeakerphone },
  { key: "launch", icon: IconRocket },
  { key: "trust", icon: IconShieldCheck },
  { key: "education", icon: IconSchool },
  { key: "other", icon: IconDots },
] as const satisfies readonly QuoteOption<string>[];
export type GoalOptionKey = (typeof GOAL_OPTIONS)[number]["key"];

/**
 * „В какъв формат ви трябва?“ (multi-select) - the four aspect ratios the plans list. One is included; each further one
 * costs the film's length again (`filmCost`). The keys are `FORMAT_OPTIONS`' in `lib/project-changes.ts`, which holds the
 * label stored on the project.
 */
export const FORMAT_OPTIONS = [
  { key: "vertical", icon: IconDeviceMobile },
  { key: "horizontal", icon: IconDeviceDesktop },
  { key: "square", icon: IconSquare },
  { key: "feed", icon: IconRectangleVertical },
] as const satisfies readonly QuoteOption<string>[];
export type FormatOptionKey = (typeof FORMAT_OPTIONS)[number]["key"];

/** „Ще има ли глас зад кадър?“ */
export const VOICEOVER_OPTIONS = [
  { key: "yes", icon: IconMicrophone },
  { key: "no", icon: IconMicrophoneOff },
] as const satisfies readonly QuoteOption<string>[];
export type VoiceoverOptionKey = (typeof VOICEOVER_OPTIONS)[number]["key"];

/** „Къде ще се публикува видеото?“ (multi-select) */
export const PLATFORM_OPTIONS = [
  { key: "instagram", icon: IconBrandInstagram },
  { key: "tiktok", icon: IconBrandTiktok },
  { key: "facebook", icon: IconBrandFacebook },
  { key: "youtube", icon: IconBrandYoutube },
  { key: "website", icon: IconWorld },
  { key: "screens", icon: IconDeviceTv },
] as const satisfies readonly QuoteOption<string>[];
export type PlatformOptionKey = (typeof PLATFORM_OPTIONS)[number]["key"];

/* ------------------------------------------------------------ AI images */

/** „Колко изображения ви трябват?“ */
export const IMAGE_COUNT_OPTIONS = [
  { key: "few", icon: IconPhoto },
  { key: "some", icon: IconStack2 },
  { key: "many", icon: IconStack3 },
  { key: "bulk", icon: IconInfinity },
] as const satisfies readonly QuoteOption<string>[];
export type ImageCountKey = (typeof IMAGE_COUNT_OPTIONS)[number]["key"];

/** „Каква резолюция?“ */
export const IMAGE_RESOLUTION_OPTIONS = [
  { key: "1080p", icon: IconBadgeHd },
  { key: "2k", icon: IconBadge2k },
  { key: "4k", icon: IconBadge4k },
] as const satisfies readonly QuoteOption<string>[];
export type ImageResolutionKey = (typeof IMAGE_RESOLUTION_OPTIONS)[number]["key"];

/** „В какво съотношение?“ (multi-select) */
export const IMAGE_RATIO_OPTIONS = [
  { key: "16:9", icon: IconCrop169 },
  { key: "9:16", icon: IconRectangleVertical },
  { key: "4:5", icon: IconCropPortrait },
  { key: "1:1", icon: IconCrop11 },
  { key: "3:2", icon: IconCropLandscape },
  { key: "other", icon: IconDots },
] as const satisfies readonly QuoteOption<string>[];
export type ImageRatioKey = (typeof IMAGE_RATIO_OPTIONS)[number]["key"];

/** „Къде ще се използват изображенията?“ (multi-select, optional) */
export const IMAGE_USAGE_OPTIONS = [
  { key: "website", icon: IconWorld },
  { key: "social", icon: IconBrandInstagram },
  { key: "ads", icon: IconAd2 },
  { key: "shop", icon: IconBuildingStore },
  { key: "print", icon: IconPrinter },
] as const satisfies readonly QuoteOption<string>[];
export type ImageUsageKey = (typeof IMAGE_USAGE_OPTIONS)[number]["key"];

/* ---------------------------------------------------------- brand mascot */

/** „Какъв тип талисман?“ */
export const MASCOT_TYPE_OPTIONS = [
  { key: "2d", icon: IconBrush },
  { key: "3d", icon: IconCube3dSphere },
  { key: "unsure", icon: IconSparkles },
] as const satisfies readonly QuoteOption<string>[];
export type MascotTypeKey = (typeof MASCOT_TYPE_OPTIONS)[number]["key"];

/** „В какъв стил?“ */
export const MASCOT_STYLE_OPTIONS = [
  { key: "cartoon", icon: IconMoodHappy },
  { key: "realistic", icon: IconCamera },
  { key: "minimal", icon: IconCircle },
  { key: "open", icon: IconPalette },
] as const satisfies readonly QuoteOption<string>[];
export type MascotStyleKey = (typeof MASCOT_STYLE_OPTIONS)[number]["key"];

/** „Къде ще живее талисманът?“ (multi-select, optional) */
export const MASCOT_USAGE_OPTIONS = [
  { key: "video", icon: IconVideo },
  { key: "social", icon: IconBrandInstagram },
  { key: "website", icon: IconWorld },
  { key: "merch", icon: IconShirt },
] as const satisfies readonly QuoteOption<string>[];
export type MascotUsageKey = (typeof MASCOT_USAGE_OPTIONS)[number]["key"];

/** „Какво ви трябва накрая?“ (multi-select, optional) */
export const MASCOT_DELIVERABLE_OPTIONS = [
  { key: "poses", icon: IconRun },
  { key: "expressions", icon: IconMoodSmile },
  { key: "animation", icon: IconPlayerPlay },
  { key: "stickers", icon: IconSticker },
  { key: "model", icon: IconCube },
] as const satisfies readonly QuoteOption<string>[];
export type MascotDeliverableKey = (typeof MASCOT_DELIVERABLE_OPTIONS)[number]["key"];

/* ------------------------------------------------------------ automation */

/** „Какво искате да автоматизирате?“ (multi-select) */
export const AUTOMATION_TASK_OPTIONS = [
  { key: "productVideos", icon: IconVideo },
  { key: "socialPosts", icon: IconBrandInstagram },
  { key: "adVariations", icon: IconAd2 },
  { key: "imageVariations", icon: IconPhoto },
  { key: "personalized", icon: IconUsers },
  { key: "other", icon: IconDots },
] as const satisfies readonly QuoteOption<string>[];
export type AutomationTaskKey = (typeof AUTOMATION_TASK_OPTIONS)[number]["key"];

/** „Какъв обем на месец?“ */
export const AUTOMATION_VOLUME_OPTIONS = [
  { key: "small", icon: IconStack },
  { key: "medium", icon: IconStack2 },
  { key: "large", icon: IconStack3 },
  { key: "xl", icon: IconInfinity },
] as const satisfies readonly QuoteOption<string>[];
export type AutomationVolumeKey = (typeof AUTOMATION_VOLUME_OPTIONS)[number]["key"];

/** „С какви материали разполагате?“ (multi-select, optional) */
export const AUTOMATION_INPUT_OPTIONS = [
  { key: "feed", icon: IconFileSpreadsheet },
  { key: "images", icon: IconPhoto },
  { key: "texts", icon: IconFileText },
  { key: "brandKit", icon: IconPalette },
  { key: "none", icon: IconSparkles },
] as const satisfies readonly QuoteOption<string>[];
export type AutomationInputKey = (typeof AUTOMATION_INPUT_OPTIONS)[number]["key"];

/** Video length bounds; the max position renders as "5+ min". */
export const LENGTH_SLIDER = {
  min: 5,
  /** 300s = 5:00; the extra tick (305) means "5+ minutes". */
  max: 305,
  default: 30,
} as const;

/**
 * Slider tick values (seconds): 5s steps up to 1 minute, then 10s steps to
 * 5 minutes; the final tick (305) renders as "5+ min". The slider itself moves
 * over tick INDICES so the step size can change mid-range.
 */
export const LENGTH_TICKS: readonly number[] = [
  ...Array.from({ length: 12 }, (_, i) => 5 + i * 5), // 5..60
  ...Array.from({ length: 24 }, (_, i) => 70 + i * 10), // 70..300
  LENGTH_SLIDER.max,
];

/** The length the slider starts on: the default, or - for a client with less video time than that - the longest they can afford. */
export const startingLength = (balance: number): number =>
  balance >= LENGTH_SLIDER.default ? LENGTH_SLIDER.default : (LENGTH_TICKS.filter((t) => t <= balance).at(-1) ?? LENGTH_SLIDER.default);

/** The video time a project takes: the film's length, once for every format it is delivered in (at least one). */
export const filmCost = (lengthSec: number, formats: readonly unknown[]) => lengthSec * Math.max(1, formats.length);

/**
 * What a client can attach to a project's brief. The files go straight from the browser to Supabase Storage, so its own
 * ceiling is the limit: **50 MB a file on the free plan** (up to 500 GB on Pro, set in the Supabase dashboard - raise this
 * number with it). The total keeps one brief from filling the free plan's 1 GB.
 */
export const BRIEF_MAX_FILE_BYTES = 50 * 1024 * 1024;
export const BRIEF_MAX_TOTAL_BYTES = 200 * 1024 * 1024;
export const BRIEF_MAX_FILES_PER_FIELD = 10;
export const BRIEF_ALLOWED_EXTENSIONS = [
  // documents
  "pdf", "doc", "docx", "txt", "rtf", "md", "ppt", "pptx", "pages", "key", "xls", "xlsx", "csv",
  // pictures and vector logos
  "png", "jpg", "jpeg", "webp", "gif", "heic", "tif", "tiff", "svg", "ai", "eps", "psd",
  // footage and sound
  "mp4", "mov", "m4v", "webm", "avi", "mkv", "mp3", "wav", "m4a", "aac", "aif", "aiff", "flac", "ogg",
  "zip",
] as const;
export const BRIEF_ACCEPT = BRIEF_ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",");

export function isAllowedBriefFile(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return (BRIEF_ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
}

/**
 * Upload limits of `/api/quote` (the old email route, whose files travel through Vercel). Vercel serverless HARD-rejects request bodies over 4.5 MB
 * (platform limit — cannot be lifted from our side), so the whole submission
 * (both upload fields together, plus multipart/JSON overhead) must stay just
 * under it. To accept truly large files the uploads would have to go directly
 * to blob storage (e.g. Vercel Blob) instead of through this endpoint.
 */
export const UPLOAD_MAX_TOTAL_BYTES = 4_400_000; // ≈4.4 MB, leaves overhead headroom
export const UPLOAD_MAX_FILES_PER_FIELD = 5;
export const UPLOAD_ALLOWED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "txt",
  "rtf",
  "md",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
] as const;

/** `accept` attribute for the file inputs — derived so the lists can't drift. */
export const UPLOAD_ACCEPT = UPLOAD_ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",");

export function isAllowedUploadName(name: string): boolean {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return (UPLOAD_ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
}

/** All quote form answers except the uploaded files (kept in component state). */
export type QuoteFormData = {
  /** Picked on the first step (the service cards). */
  service: QuoteServiceKey | "";
  /* AI images */
  imageCount: ImageCountKey | "";
  imageResolution: ImageResolutionKey | "";
  imageRatios: ImageRatioKey[];
  imageUsage: ImageUsageKey[];
  /* Brand mascot */
  mascotType: MascotTypeKey | "";
  mascotStyle: MascotStyleKey | "";
  mascotUsage: MascotUsageKey[];
  mascotDeliverables: MascotDeliverableKey[];
  /* Automation */
  automationTasks: AutomationTaskKey[];
  automationVolume: AutomationVolumeKey | "";
  automationInputs: AutomationInputKey[];
  /** Free-text brief for the images / mascot / automation flows (the video flow has `scriptText`). */
  brief: string;
  /* AI video */
  script: ScriptOptionKey | "";
  scriptText: string;
  goal: GoalOptionKey | "";
  /** Free text shown/collected when goal === "other". */
  goalOther: string;
  lengthSec: number;
  /** "Не знам — вие препоръчайте" overrides the slider value. */
  lengthFlexible: boolean;
  formats: FormatOptionKey[];
  voiceover: VoiceoverOptionKey | "";
  refLinks: string;
  /** Links to files over the upload limit: the script / idea step's and the materials'. */
  scriptLinks: string;
  materialLinks: string;
  platforms: PlatformOptionKey[];
  /** yyyy-mm-dd from the mini calendar; empty = not chosen. */
  deadline: string;
  /** "Нямам краен срок" — overrides any picked date. */
  deadlineFlexible: boolean;
  notes: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  /** "Как ни намерихте?" — option key from `contact.foundUsOptions`; optional. */
  foundUs: string;
  termsAccepted: boolean;
  /** Honeypot — must stay empty for real users. */
  website: string;
};

export const QUOTE_FORM_DEFAULTS: QuoteFormData = {
  service: "",
  imageCount: "",
  imageResolution: "",
  imageRatios: [],
  imageUsage: [],
  mascotType: "",
  mascotStyle: "",
  mascotUsage: [],
  mascotDeliverables: [],
  automationTasks: [],
  automationVolume: "",
  automationInputs: [],
  brief: "",
  script: "",
  scriptText: "",
  goal: "",
  goalOther: "",
  lengthSec: LENGTH_SLIDER.default,
  lengthFlexible: false,
  formats: [],
  voiceover: "",
  refLinks: "",
  scriptLinks: "",
  materialLinks: "",
  platforms: [],
  deadline: "",
  deadlineFlexible: false,
  notes: "",
  name: "",
  email: "",
  phone: "",
  company: "",
  foundUs: "",
  termsAccepted: false,
  website: "",
};

/**
 * Field setter handed to every step. Accepts a value OR an updater function
 * (like `setState`). Handlers that derive the next value from the current one
 * — the multi-select toggles — MUST use the updater form: reading `data.x`
 * inside a handler captures the array from that render, and `OptionCard` is
 * memoized on props only, so an unchanged card keeps its stale closure and
 * would clobber selections made since.
 */
export type QuoteFieldUpdater = <K extends keyof QuoteFormData>(
  field: K,
  value: QuoteFormData[K] | ((prev: QuoteFormData[K]) => QuoteFormData[K])
) => void;

/** Add/remove `key` in a multi-select array field — safe inside stale closures. */
export function toggleInArray<T>(values: readonly T[], key: T): T[] {
  return values.includes(key) ? values.filter((v) => v !== key) : [...values, key];
}

/** Per-step gating for the wizard's Next/Submit buttons (server mirrors this). */
export function isQuoteStepValid(
  step: QuoteStepKey,
  data: QuoteFormData,
  emailRe: RegExp
): boolean {
  switch (step) {
    case "service":
      return data.service !== "";
    case "script":
      return data.script !== "";
    case "goal":
      return data.goal !== "";
    case "video":
      return data.formats.length > 0 && data.voiceover !== "";
    case "imagesSpecs":
      return data.imageCount !== "" && data.imageResolution !== "" && data.imageRatios.length > 0;
    case "mascotStyle":
      return data.mascotType !== "" && data.mascotStyle !== "";
    case "automationScope":
      return data.automationTasks.length > 0 && data.automationVolume !== "";
    case "imagesBrief":
    case "mascotBrief":
    case "automationBrief":
      return data.brief.trim() !== "";
    case "details":
    case "imagesTiming":
    case "mascotTiming":
    case "automationTiming":
      return true;
    case "contact":
      return (
        data.name.trim() !== "" &&
        emailRe.test(data.email.trim()) &&
        data.termsAccepted
      );
  }
}

/** Human-readable length for emails/summary: "45 сек" / "1:30 мин" / "5+ мин". */
export function formatLengthSec(
  sec: number,
  units: { seconds: string; minutes: string; lengthMax: string }
): string {
  if (sec >= LENGTH_SLIDER.max) return units.lengthMax;
  if (sec < 60) return `${sec} ${units.seconds}`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")} ${units.minutes}`;
}
