import { DEFAULT_LANG, type Lang } from "@/i18n/config";

const vnd = new Intl.NumberFormat("vi-VN");
const vndInEnglish = new Intl.NumberFormat("en-US");

/** "3.000.000đ" in Vietnamese, "3,000,000 VND" in English. */
export const formatPrice = (amount: number, lang: Lang) =>
  lang === DEFAULT_LANG ? `${vnd.format(amount)}đ` : `${vndInEnglish.format(amount)} VND`;

const englishDate = (isoDate: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(isoDate));

/** "2026-12-28" becomes "28/12/2026", or "28 December 2026", which nobody reads the wrong way round. */
export const formatDate = (isoDate: string, lang: Lang) =>
  lang === DEFAULT_LANG
    ? isoDate.split("-").reverse().join("/")
    : englishDate(isoDate, { day: "numeric", month: "long", year: "numeric" });

/** "2026-12-28" becomes "12/2026" or "December 2026". */
export const formatMonth = (isoDate: string, lang: Lang) =>
  lang === DEFAULT_LANG
    ? isoDate.split("-").slice(0, 2).reverse().join("/")
    : englishDate(isoDate, { month: "long", year: "numeric" });

export const todayInVietnam = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date(),
  );

/** Splits a text area where every line is one item. */
export const toLines = (text: string | null | undefined) =>
  (text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
