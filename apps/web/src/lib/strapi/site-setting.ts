import "server-only";

import type { Lang } from "@/i18n/config";

import { getContent } from "./client";
import { inLanguage } from "./in-language";

export type SiteSetting = {
  theme: string;
  brandName: string;
  tagline?: string | null;
  phone?: string | null;
  zalo?: string | null;
  email?: string | null;
  area?: string | null;
  replyHours?: string | null;
  /** Set while the website shows drawings instead of photos, so visitors do not take them for the owner's work. */
  photoNotice?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  seoTitle: string;
  seoDescription: string;
};

/** Shown until Strapi answers for the first time. */
const FALLBACK = {
  theme: "Nền sáng, xanh đêm",
  brandName: "HDMI",
  tagline: "Chụp ảnh cưới, kỷ yếu, gia đình. Khóa học AI. Thiết kế phần mềm.",
  taglineEn: "Wedding, yearbook and family photography. AI courses. Software design.",
  seoTitle: "HDMI: chụp ảnh, khóa học AI và thiết kế phần mềm",
  seoTitleEn: "HDMI: photography, AI courses and software design",
  seoDescription:
    "Chụp ảnh cưới, kỷ yếu, gia đình. Khóa học AI. Thiết kế website và phần mềm.",
  seoDescriptionEn:
    "Wedding, yearbook and family photography. AI courses. Website and software design.",
};

export async function getSiteSetting(lang: Lang): Promise<SiteSetting> {
  return inLanguage((await getContent<SiteSetting>("site-setting")) ?? FALLBACK, lang);
}
