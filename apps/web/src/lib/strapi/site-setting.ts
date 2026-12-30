import "server-only";

import { getContent } from "./client";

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

const FALLBACK: SiteSetting = {
  theme: "Nền sáng, xanh đêm",
  brandName: "HDMI",
  tagline: "Chụp ảnh cưới, kỷ yếu, gia đình. Khóa học AI. Thiết kế phần mềm.",
  seoTitle: "HDMI: chụp ảnh, khóa học AI và thiết kế phần mềm",
  seoDescription:
    "Chụp ảnh cưới, kỷ yếu, gia đình. Khóa học AI. Thiết kế website và phần mềm.",
};

export async function getSiteSetting(): Promise<SiteSetting> {
  return (await getContent<SiteSetting>("site-setting")) ?? FALLBACK;
}
