import "server-only";

import { cacheLife } from "next/cache";

import type { Lang } from "@/i18n/config";
import type { Ui } from "@/i18n/vi/ui";
import { todayInVietnam } from "@/lib/format";
import type { Service } from "@/lib/services";

import { CONTENT_LIFE, getContent } from "./client";
import { inLanguage } from "./in-language";

type ImageFile = { url: string; width: number; height: number };

export type Media = ImageFile & {
  alternativeText?: string | null;
  /** Percentages, set by the editor in the media library. */
  focalPoint?: { x: number; y: number } | null;
  formats?: { large?: ImageFile } | null;
};

export type Slide = {
  id: number;
  image: Media;
  title: string;
  text?: string | null;
  primaryLabel?: string | null;
  primaryUrl?: string | null;
  secondaryLabel?: string | null;
  secondaryUrl?: string | null;
};

export type Story = { id: number; heading: string; body: string; image: Media };

type Homepage = {
  heroSlides: Slide[];
  greeting?: string | null;
  stories: Story[];
  photoTagline?: string | null;
  courseIntro?: string | null;
  photoStrip?: Media[] | null;
};

export type PhotoCategory = {
  documentId: string;
  name: string;
  slug: string;
  summary?: string | null;
  intro?: string | null;
  isMain: boolean;
  cover?: Media | null;
};

export type Album = {
  documentId: string;
  name: string;
  slug: string;
  location?: string | null;
  shotAt?: string | null;
  story?: string | null;
  updatedAt: string;
  cover: Media;
  category?: { name: string; slug: string } | null;
};

export type PhotoPackage = {
  documentId: string;
  name: string;
  price?: number | null;
  isStartingPrice: boolean;
  benefits: string;
  highlighted: boolean;
  category?: { name: string } | null;
};

type Intake = {
  id: number;
  startDate: string;
  schedule: string;
  format: keyof Ui["courseFormats"];
};

export type Course = {
  documentId: string;
  name: string;
  slug: string;
  audience: string;
  summary: string;
  outcome?: string | null;
  sessions?: string | null;
  fee?: number | null;
  /** Upcoming only, nearest first. */
  intakes: Intake[];
};

export type SoftwareService = {
  documentId: string;
  name: string;
  summary: string;
};

export type Project = {
  documentId: string;
  name: string;
  cover: Media;
  problem: string;
  solution?: string | null;
  result?: string | null;
  duration?: string | null;
  url?: string | null;
  featured: boolean;
  service?: { name: string } | null;
};

export type Testimonial = {
  documentId: string;
  customerName: string;
  customerDetail?: string | null;
  quote: string;
};

export type Faq = {
  documentId: string;
  question: string;
  answer: string;
  service: Service | "Chung";
  showOnSite: boolean;
  useInChatbot: boolean;
};

const MEDIA_FIELDS = "url,width,height,alternativeText,focalPoint,formats";

/** Builds a Strapi query string; `media` populates an image with only the fields we use. */
function query(params: Record<string, string>, ...media: string[]) {
  const search = new URLSearchParams({ "pagination[pageSize]": "100", ...params });
  for (const path of media) search.set(`${path}[fields]`, MEDIA_FIELDS);
  return search.toString();
}

const byOrder = { sort: "order:asc,createdAt:asc" };

async function getList<T>(lang: Lang, path: string) {
  return inLanguage((await getContent<T[]>(path)) ?? [], lang);
}

export const getHomepage = async (lang: Lang) => {
  const search = new URLSearchParams();
  search.set("populate[heroSlides][populate][image][fields]", MEDIA_FIELDS);
  search.set("populate[stories][populate][image][fields]", MEDIA_FIELDS);
  search.set("populate[photoStrip][fields]", MEDIA_FIELDS);
  return inLanguage(await getContent<Homepage>(`homepage?${search}`), lang);
};

export const getPhotoCategories = (lang: Lang) =>
  getList<PhotoCategory>(lang, `photo-categories?${query(byOrder, "populate[cover]")}`);

export const getAlbums = (lang: Lang) =>
  getList<Album>(
    lang,
    `albums?${query(
      { sort: "featured:desc,shotAt:desc", "populate[category][fields]": "name,nameEn,slug" },
      "populate[cover]",
    )}`,
  );

export async function getAlbumPhotos(documentId: string, lang: Lang) {
  const [album] = await getList<{ photos: Media[] | null }>(
    lang,
    `albums?${query(
      { "filters[documentId]": documentId, fields: "name" },
      "populate[photos]",
    )}`,
  );
  return album?.photos ?? [];
}

export const getPhotoPackages = (lang: Lang) =>
  getList<PhotoPackage>(
    lang,
    `photo-packages?${query({ ...byOrder, "populate[category][fields]": "name,nameEn" })}`,
  );

export async function getCourses(lang: Lang) {
  "use cache";
  // The hourly refresh also drops an intake soon after its start date.
  cacheLife(CONTENT_LIFE);

  const today = todayInVietnam();
  const courses = await getList<Course>(
    lang,
    `courses?${query({ ...byOrder, "populate[intakes]": "true" })}`,
  );
  return courses.map((course) => ({
    ...course,
    intakes: course.intakes
      .filter(({ startDate }) => startDate >= today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate)),
  }));
}

export const getSoftwareServices = (lang: Lang) =>
  getList<SoftwareService>(lang, `software-services?${query(byOrder)}`);

export const getProjects = (lang: Lang) =>
  getList<Project>(
    lang,
    `projects?${query(
      {
        sort: "featured:desc,order:asc,createdAt:asc",
        "populate[service][fields]": "name,nameEn",
      },
      "populate[cover]",
    )}`,
  );

export const getTestimonials = (lang: Lang) =>
  getList<Testimonial>(lang, `testimonials?${query(byOrder)}`);

export const getFaqs = (lang: Lang) => getList<Faq>(lang, `faqs?${query(byOrder)}`);

/** The questions shown on the page of one service. */
export const getPageFaqs = async (lang: Lang, service: Service) =>
  (await getFaqs(lang)).filter((faq) => faq.showOnSite && faq.service === service);
