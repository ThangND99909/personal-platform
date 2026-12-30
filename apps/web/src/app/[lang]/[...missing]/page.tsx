import { notFound } from "next/navigation";

/** This page never shows anything itself, so there is no loading state to check in development. */
export const instant = false;

/** Catches every address without a page, so visitors get the "not found" page in their language. */
export default function MissingPage() {
  notFound();
}
