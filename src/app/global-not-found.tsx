import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";
import { NotFoundPanel } from "@/components/not-found-panel";
import { getDictionary } from "@/lib/i18n/config";

export const metadata: Metadata = { title: getDictionary("en").notFound.metaTitle, robots: { index: false, follow: true } };

/** The 404 page for an address no route matches - a whole document, because the root layout lives under `[lang]`. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className="dark site-deep" style={{ colorScheme: "dark" }}>
      <body className="font-sans antialiased">
        <NotFoundPanel />
      </body>
    </html>
  );
}
