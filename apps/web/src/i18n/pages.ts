import "server-only";

import type { Lang } from "./config";
import { pages as en } from "./en/pages";
import { pages as vi, type Pages } from "./vi/pages";

/** Headings, paragraphs and search descriptions of the pages. */
export const PAGES: Record<Lang, Pages> = { vi, en };
