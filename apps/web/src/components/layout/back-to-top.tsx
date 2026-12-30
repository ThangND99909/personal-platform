"use client";

import { useSyncExternalStore } from "react";

import { useUi } from "@/i18n/client";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** Appears once the visitor is more than one screen down the page. */
export function BackToTop() {
  const { backToTop } = useUi();
  const isShown = useSyncExternalStore(
    subscribe,
    () => window.scrollY > window.innerHeight,
    () => false,
  );

  const goToTop = () => {
    window.scrollTo({ top: 0 });
    // This button is about to disappear, so keyboard users continue from the logo.
    document.querySelector<HTMLElement>("header [data-home]")?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      aria-label={backToTop}
      onClick={goToTop}
      // Sits right above the chat button and lines up with it.
      className={`fixed right-5 bottom-21 z-30 grid size-12 cursor-pointer place-items-center rounded-full border border-line bg-bg text-ink shadow-lg hover:brightness-105 motion-safe:transition-[opacity,visibility] motion-safe:duration-300 sm:right-6 sm:bottom-25 ${isShown ? "" : "invisible opacity-0"}`}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
