import type { ComponentType, ReactNode } from "react";
import {
  IconBookmarkFilled,
  IconCamera,
  IconCirclePlus,
  IconDots,
  IconDotsVertical,
  IconHeartFilled,
  IconHomeFilled,
  IconMessage,
  IconMessageCircleFilled,
  IconMovie,
  IconMusic,
  IconPlayerPlayFilled,
  IconPlus,
  IconRepeat,
  IconSearch,
  IconSend,
  IconShare3,
  IconSquareRoundedPlus,
  IconThumbDownFilled,
  IconThumbUpFilled,
  IconUser,
  IconUserCircle,
  IconUsers,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";

export type TrendApp = "reels" | "tiktok" | "shorts";

/** The words on the three screens (`t.trends.apps`). */
export type TrendAppCopy = {
  handle: string;
  reels: string;
  follow: string;
  audio: string;
  following: string;
  forYou: string;
  sound: string;
  home: string;
  friends: string;
  inbox: string;
  profile: string;
  shorts: string;
  subscribe: string;
  dislike: string;
  share: string;
  remix: string;
  subscriptions: string;
  you: string;
  views: string;
};

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

const SHADOW = "drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]";

/** One button of the right-hand column: the icon and, where the app shows one, a word or a number under it. */
function RailItem({ icon: Glyph, label }: { icon: Icon; label?: string }) {
  return (
    <span className="flex flex-col items-center gap-[0.25em]">
      <Glyph className={cn("size-[2.7em]", SHADOW)} aria-hidden />
      {label ? <span className={cn("text-[0.95em] font-semibold leading-none", SHADOW)}>{label}</span> : null}
    </span>
  );
}

/** The brand's ringed planet (the site icon, 96px, 2 KB), as the account's picture. */
const PLANET = "/brand/keplerbay-planet-96.webp";

/** The account's round picture: the Keplerbay planet on its black ground. */
function Avatar({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <span className={cn("relative block shrink-0 rounded-full bg-black ring-[0.12em] ring-white", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a 2 KB icon drawn at 20-30px: the optimizer would only blur it */}
      <img src={PLANET} alt="" loading="lazy" decoding="async" className="size-full rounded-full object-cover" />
      {children}
    </span>
  );
}

/** A tab of the bar along the bottom. */
function Tab({ icon: Glyph, label, dim }: { icon: Icon; label?: string; dim?: boolean }) {
  return (
    <span className={cn("flex flex-1 flex-col items-center gap-[0.2em]", dim && "text-white/60")}>
      <Glyph className="size-[2.1em]" aria-hidden />
      {label ? <span className="text-[0.8em] font-medium leading-none">{label}</span> : null}
    </span>
  );
}

/**
 * The screen of a short-video app drawn over a trend film (the owner, 28-12-2026): Instagram Reels, TikTok or YouTube
 * Shorts - the top bar, the column of buttons on the right, the account and caption, the tabs along the bottom. All of it
 * is markup and inline icons plus the 2 KB planet for the account picture (no script), so it costs nothing to load, and it is a picture of an interface:
 * hidden from screen readers, nothing in it can be pressed.
 *
 * Every size is in `em` of a font size tied to the frame's width (`cqw` - the frame is a size container), so the screen
 * scales with the film from a phone's narrow column to the desktop.
 *
 * `views` is the film's real view count on that app ("1.2M"), shown as a small counter. Leave it out until the real
 * number is known: an invented one would be a false claim about our own work.
 */
export function TrendAppScreen({ app, caption, views, copy }: { app: TrendApp; caption: string; views?: string; copy: TrendAppCopy }) {
  const handle = app === "reels" ? copy.handle : `@${copy.handle}`;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 select-none text-white" style={{ fontSize: "3.7cqw" }}>
      {/* Shades under the top bar and the caption, so the white type reads on any frame of the film. */}
      <span className="absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-black/55 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-black/75 to-transparent" />

      {/* Top bar */}
      <div className="absolute inset-x-[1.2em] top-[1.3em] flex items-center justify-between">
        {app === "reels" ? (
          <>
            <span className={cn("text-[1.9em] font-bold leading-none", SHADOW)}>{copy.reels}</span>
            <IconCamera className={cn("size-[2.3em]", SHADOW)} aria-hidden />
          </>
        ) : app === "tiktok" ? (
          <>
            <span className="size-[2em]" />
            <span className={cn("flex items-center gap-[1em] text-[1.3em] font-semibold leading-none", SHADOW)}>
              <span className="text-white/65">{copy.following}</span>
              <span className="relative pb-[0.45em]">
                {copy.forYou}
                <span className="absolute inset-x-[25%] bottom-0 h-[0.16em] rounded-full bg-white" />
              </span>
            </span>
            <IconSearch className={cn("size-[2em]", SHADOW)} aria-hidden />
          </>
        ) : (
          <>
            <span className={cn("flex items-center gap-[0.35em] text-[1.7em] font-bold leading-none", SHADOW)}>
              <span className="grid h-[0.95em] w-[0.8em] place-items-center rounded-[0.22em] bg-[#ff0033]">
                <IconPlayerPlayFilled className="size-[0.5em] text-white" aria-hidden />
              </span>
              {copy.shorts}
            </span>
            <span className="flex items-center gap-[0.9em]">
              <IconSearch className={cn("size-[2em]", SHADOW)} aria-hidden />
              <IconDotsVertical className={cn("size-[2em]", SHADOW)} aria-hidden />
            </span>
          </>
        )}
      </div>

      {/* The real view count, once there is one. */}
      {views ? (
        <span className="absolute left-[1.2em] top-[4.6em] flex items-center gap-[0.35em] rounded-full bg-black/55 px-[0.8em] py-[0.4em] text-[1em] font-semibold leading-none">
          <IconPlayerPlayFilled className="size-[1em]" aria-hidden />
          {views} {copy.views}
        </span>
      ) : null}

      {/* The column of buttons on the right */}
      <div className="absolute bottom-[6.2em] right-[1em] flex flex-col items-center gap-[1.5em]">
        {app === "reels" ? (
          <>
            <RailItem icon={IconHeartFilled} />
            <RailItem icon={IconMessageCircleFilled} />
            <RailItem icon={IconSend} />
            <RailItem icon={IconDots} />
            <span className="size-[2.3em] overflow-hidden rounded-[0.5em] bg-black ring-[0.14em] ring-white">
              {/* eslint-disable-next-line @next/next/no-img-element -- as the avatar */}
              <img src={PLANET} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
            </span>
          </>
        ) : app === "tiktok" ? (
          <>
            <Avatar className="size-[3.4em]">
              <span className="absolute -bottom-[0.7em] left-1/2 grid size-[1.5em] -translate-x-1/2 place-items-center rounded-full bg-[#fe2c55]">
                <IconPlus className="size-[1em]" aria-hidden />
              </span>
            </Avatar>
            <RailItem icon={IconHeartFilled} />
            <RailItem icon={IconMessageCircleFilled} />
            <RailItem icon={IconBookmarkFilled} />
            <RailItem icon={IconShare3} />
            <span className="grid size-[2.9em] place-items-center rounded-full bg-[radial-gradient(circle,#3a3a3a_30%,#111_32%,#2a2a2a_60%,#111_62%)] ring-[0.1em] ring-white/20">
              {/* eslint-disable-next-line @next/next/no-img-element -- as the avatar */}
              <img src={PLANET} alt="" loading="lazy" decoding="async" className="size-[1.5em] rounded-full object-cover" />
            </span>
          </>
        ) : (
          <>
            <RailItem icon={IconThumbUpFilled} />
            <RailItem icon={IconThumbDownFilled} label={copy.dislike} />
            <RailItem icon={IconMessageCircleFilled} />
            <RailItem icon={IconShare3} label={copy.share} />
            <RailItem icon={IconRepeat} label={copy.remix} />
          </>
        )}
      </div>

      {/* The account, the caption and the sound */}
      <div className="absolute bottom-[5.3em] left-[1.2em] right-[5.6em] flex flex-col gap-[0.7em]">
        <span className="flex items-center gap-[0.7em]">
          {app === "tiktok" ? null : <Avatar className="size-[2.6em]" />}
          <span className={cn("truncate text-[1.25em] font-bold leading-none", SHADOW)}>{handle}</span>
          {app === "reels" ? (
            <span className="rounded-[0.6em] border border-white/90 px-[0.7em] py-[0.35em] text-[1em] font-semibold leading-none">{copy.follow}</span>
          ) : app === "shorts" ? (
            <span className="rounded-full bg-white px-[0.9em] py-[0.45em] text-[1em] font-semibold leading-none text-black">{copy.subscribe}</span>
          ) : null}
        </span>
        <span className={cn("line-clamp-2 text-[1.15em] leading-snug", SHADOW)}>{caption}</span>
        {app === "shorts" ? null : (
          <span className={cn("flex items-center gap-[0.4em] text-[1.05em] leading-none", SHADOW)}>
            <IconMusic className="size-[1.2em] shrink-0" aria-hidden />
            <span className="truncate">{app === "reels" ? copy.audio : copy.sound}</span>
          </span>
        )}
      </div>

      {/* The tabs along the bottom */}
      <div className="absolute inset-x-0 bottom-0 flex h-[4.3em] items-center bg-black px-[0.6em]">
        {app === "reels" ? (
          <>
            <Tab icon={IconHomeFilled} />
            <Tab icon={IconSearch} />
            <Tab icon={IconSquareRoundedPlus} />
            <Tab icon={IconMovie} />
            <Tab icon={IconUserCircle} />
          </>
        ) : app === "tiktok" ? (
          <>
            <Tab icon={IconHomeFilled} label={copy.home} />
            <Tab icon={IconUsers} label={copy.friends} dim />
            <span className="flex flex-1 justify-center">
              <span className="relative grid h-[2.1em] w-[3.2em] place-items-center rounded-[0.6em] bg-white text-black shadow-[-0.28em_0_0_#25f4ee,0.28em_0_0_#fe2c55]">
                <IconPlus className="size-[1.4em]" aria-hidden />
              </span>
            </span>
            <Tab icon={IconMessage} label={copy.inbox} dim />
            <Tab icon={IconUser} label={copy.profile} dim />
          </>
        ) : (
          <>
            <Tab icon={IconHomeFilled} label={copy.home} dim />
            <Tab icon={IconPlayerPlayFilled} label={copy.shorts} />
            <Tab icon={IconCirclePlus} />
            <Tab icon={IconMovie} label={copy.subscriptions} dim />
            <Tab icon={IconUserCircle} label={copy.you} dim />
          </>
        )}
      </div>
    </div>
  );
}
