"use client";

import { useSitePath } from "@/i18n/client";

/**
 * On the home page the header sits on top of the dark hero photo; elsewhere it is in the flow.
 * --on-current is for text on a shape that is filled with the text colour.
 */
export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const isOverHero = useSitePath() === "/";

  return (
    <header
      className={`z-20 ${isOverHero ? "absolute inset-x-0 text-white [--on-current:var(--bg-deep)]" : "relative [--on-current:var(--bg)]"}`}
    >
      {children}
    </header>
  );
}
