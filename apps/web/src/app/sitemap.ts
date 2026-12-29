import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { SITE_URL } from "@/lib/site-url";
import { getAlbums } from "@/lib/strapi/content";

const PAGES = ["", "/chup-anh", "/khoa-hoc-ai", "/phan-mem", "/lien-he", "/chinh-sach-bao-mat"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Read the address when asked: the Docker image is built without knowing it.
  await connection();
  const albums = await getAlbums();
  return [
    ...PAGES.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...albums.map(({ slug, updatedAt }) => ({
      url: `${SITE_URL}/chup-anh/${slug}`,
      lastModified: updatedAt,
    })),
  ];
}
