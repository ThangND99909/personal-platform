/** Vietnamese lives at the plain addresses, English under /en. */
export const LANGS = ["vi", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "vi";

export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);

/** For values that visitors can change, such as a form field. */
export const toLang = (value: unknown): Lang => (isLang(value) ? value : DEFAULT_LANG);

export const otherLang = (lang: Lang): Lang => (lang === "vi" ? "en" : "vi");

/** "/lien-he" becomes "/en/lien-he" on the English site. Other websites and #anchors stay as they are. */
export function localPath(lang: Lang, href: string) {
  if (lang === DEFAULT_LANG || !href.startsWith("/")) return href;
  return `/${lang}${href.replace(/^\/(?=[?#]|$)/, "")}`;
}

/** The address without its language: "/en/lien-he" and "/vi/lien-he" both become "/lien-he". */
export const withoutLang = (pathname: string) =>
  pathname.replace(new RegExp(`^/(?:${LANGS.join("|")})(?=/|$)`), "") || "/";
