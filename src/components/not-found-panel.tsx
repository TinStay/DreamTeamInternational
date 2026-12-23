import { BrandWordmark } from "@/components/ui/brand-wordmark";
import { getDictionary } from "@/lib/i18n/config";
import { homePath, planPath, portfolioPath } from "@/lib/routes";

/**
 * The 404 page's content: the logo, a line and the way back. It takes nothing from the page around it (no language
 * context, plain links), because `app/global-not-found.tsx` renders it outside the site's layout.
 */
export function NotFoundPanel() {
  const n = getDictionary("en").notFound;
  const link = "inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-bold transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5";
  const quiet = `${link} border border-white/20 text-white/85 hover:bg-white/10`;
  return (
    <main className="theme-dark relative flex min-h-screen flex-col items-center justify-center overflow-x-clip bg-[radial-gradient(60%_50%_at_50%_0%,rgba(255,110,20,0.16),transparent_70%),#0a0b0d] px-5 py-20 text-center text-white">
      <a href={homePath("en")} className="transition-transform duration-200 ease-out hover:scale-[1.03]">
        <BrandWordmark priority className="h-10 w-auto" />
      </a>
      <p className="mt-12 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a1f]">{n.eyebrow}</p>
      <h1 className="mt-3 max-w-[18ch] font-heading text-[clamp(2rem,6vw,3.75rem)] font-black uppercase leading-[1.02] text-balance">{n.title}</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-white/65">{n.text}</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <a href={homePath("en")} className={`${link} bg-[linear-gradient(115deg,#ff5e00_0%,#ff8a1f_45%,#ffb066_100%)] text-white shadow-[0_14px_34px_-14px_rgba(255,106,20,0.85)]`}>
          {n.home}
        </a>
        <a href={planPath("en")} className={quiet}>
          {n.pricing}
        </a>
        <a href={portfolioPath("en")} className={quiet}>
          {n.portfolio}
        </a>
      </div>
    </main>
  );
}
