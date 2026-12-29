"use client";

import { usePathname } from "next/navigation";

/** On the home page the header sits on top of the dark hero photo; elsewhere it is in the flow. */
export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const isOverHero = usePathname() === "/";

  return (
    <header className={`z-20 ${isOverHero ? "absolute inset-x-0 text-white" : "relative"}`}>
      {children}
    </header>
  );
}
