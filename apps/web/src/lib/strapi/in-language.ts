import type { Lang } from "@/i18n/config";

/**
 * Picks one language from Strapi's content. The English text sits next to the Vietnamese in a
 * field that ends in "En" (name, nameEn), so prices, dates and photos are shared and never differ.
 * Where the English is empty, the Vietnamese stays. Where the Vietnamese is empty, so is the
 * English: a text the owner clears is gone in both languages.
 */
export function inLanguage<T>(content: T, lang: Lang): T {
  if (Array.isArray(content)) return content.map((item) => inLanguage(item, lang)) as T;
  if (content === null || typeof content !== "object") return content;

  const fields = content as Record<string, unknown>;
  const result: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(fields)) {
    if (name.endsWith("En")) continue;
    const english = lang === "en" && value && fields[`${name}En`];
    result[name] = english || inLanguage(value, lang);
  }
  // Photos are described in Vietnamese only. English pages use the name of the album instead.
  if (lang === "en" && "alternativeText" in result) result.alternativeText = null;
  return result as T;
}
