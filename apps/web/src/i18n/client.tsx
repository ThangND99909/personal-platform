"use client";

import { usePathname } from "next/navigation";
import { createContext, use } from "react";

import { DEFAULT_LANG, withoutLang, type Lang } from "./config";
import { UI } from "./ui";

const LangContext = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>;
}

export const useLang = () => use(LangContext);

/** Buttons, labels and messages in the language of the page. */
export const useUi = () => UI[useLang()];

/**
 * The address without its language, so "/" is the home page in both. Unlike usePathname(), it is
 * the same on the server, where Vietnamese pages are built under /vi.
 */
export const useSitePath = () => withoutLang(usePathname());
