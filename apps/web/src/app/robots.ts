import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { SITE_URL } from "@/lib/site-url";

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Read the address when asked: the Docker image is built without knowing it.
  await connection();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
