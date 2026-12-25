"use client";

import { useTheme } from "next-themes";

import { SkyToggle } from "@/components/ui/sky-toggle";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/lib/use-media-query";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const mounted = useHydrated();
  const { theme, setTheme } = useTheme();

  if (!mounted) {
    return (
      <div
        className={cn("inline-block h-6 w-[52px] shrink-0 rounded-full bg-border/30", className)}
        aria-hidden
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <SkyToggle
      className={className}
      checked={isDark}
      onCheckedChange={(next) => setTheme(next ? "dark" : "light")}
      aria-label="Toggle color theme"
    />
  );
}
