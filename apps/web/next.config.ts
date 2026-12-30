import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Next.js would take every Vietnamese address for a language, because those pages are rewritten
    // to /vi below, and then ask for the same page again and again.
    optimisticRouting: false,
  },
  images: {
    localPatterns: [{ pathname: "/uploads/**", search: "" }],
    // Strapi's largest format is 2400px wide, see apps/cms/config/plugins.ts.
    deviceSizes: [640, 828, 1080, 1440, 1920, 2400],
    maximumDiskCacheSize: 1_000_000_000,
  },
  poweredByHeader: false,
  // Pages are built under /vi and /en. Vietnamese is shown at the address without a language.
  redirects: async () => [
    { source: "/vi", destination: "/", permanent: true },
    { source: "/vi/:path*", destination: "/:path*", permanent: true },
  ],
  rewrites: async () => [
    { source: "/:path((?!(?:en|api|uploads|_next)(?:/|$)).*)", destination: "/vi/:path" },
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
