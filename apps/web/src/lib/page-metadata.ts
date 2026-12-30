import type { Metadata } from "next";

import { DEFAULT_LANG, localPath, type Lang } from "@/i18n/config";

/** Tells search engines that both languages of a page belong together. */
export const languageLinks = (path: string) => ({
  vi: localPath("vi", path),
  en: localPath("en", path),
  "x-default": localPath(DEFAULT_LANG, path),
});

type Texts = { metaTitle: string; metaDescription: string };

export const pageMetadata = (lang: Lang, path: string, texts?: Texts): Metadata => ({
  // Left out when there are none: an undefined title would erase the one from the layout.
  ...(texts && { title: texts.metaTitle, description: texts.metaDescription }),
  alternates: { canonical: localPath(lang, path), languages: languageLinks(path) },
});

/** Language of a page for social networks. */
export const OPEN_GRAPH_LOCALE: Record<Lang, string> = { vi: "vi_VN", en: "en_US" };
