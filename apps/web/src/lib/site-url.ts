/** Public address without a trailing slash, used for share links, the sitemap and search engines. */
export const SITE_URL = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
