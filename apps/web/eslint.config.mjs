import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.tsx"],
    // The three files that know about the language in the address.
    ignores: [
      "src/i18n/client.tsx",
      "src/components/ui/site-link.tsx",
      "src/components/layout/language-switch.tsx",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        { name: "next/link", message: "Use SiteLink, which keeps visitors in their language." },
        { name: "next/navigation", importNames: ["usePathname"], message: "Use useSitePath from @/i18n/client." },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
