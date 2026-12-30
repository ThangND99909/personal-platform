import { notFound } from "next/navigation";
import { lang } from "next/root-params";

import { isLang, type Lang } from "./config";

/** The language of the page being rendered. Works in Server Components only. */
export async function getLang(): Promise<Lang> {
  const value = await lang();
  return isLang(value) ? value : notFound();
}
