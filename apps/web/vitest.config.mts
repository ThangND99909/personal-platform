import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // Next.js provides this package itself; outside Next.js it has to point somewhere.
    alias: { "server-only": "next/dist/compiled/server-only/empty.js" },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    unstubGlobals: true,
    unstubEnvs: true,
  },
});
