import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { DEFAULT_LANG, LANGS, localPath } from "@/i18n/config";
import { languageLinks } from "@/lib/page-metadata";
import { SITE_URL } from "@/lib/site-url";
import { getAlbums } from "@/lib/strapi/content";

const PAGES = ["/", "/chup-anh", "/khoa-hoc-ai", "/phan-mem", "/lien-he", "/chinh-sach-bao-mat"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Read the address when asked: the Docker image is built without knowing it.
  await connection();
  const albums = await getAlbums(DEFAULT_LANG);
  const pages = [
    ...PAGES.map((path) => ({ path, lastModified: undefined })),
    ...albums.map(({ slug, updatedAt }) => ({ path: `/chup-anh/${slug}`, lastModified: updatedAt })),
  ];
  return pages.flatMap(({ path, lastModified }) => {
    const languages = Object.fromEntries(
      Object.entries(languageLinks(path)).map(([lang, href]) => [lang, SITE_URL + href]),
    );
    return LANGS.map((lang) => ({
      url: SITE_URL + localPath(lang, path),
      lastModified,
      alternates: { languages },
    }));
  });
}
