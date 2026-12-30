import type { Lang } from "./config";
import { ui as en } from "./en/ui";
import { ui as vi, type Ui } from "./vi/ui";

/** Short texts used in the browser. Longer page texts are in pages.ts and stay on the server. */
export const UI: Record<Lang, Ui> = { vi, en };
