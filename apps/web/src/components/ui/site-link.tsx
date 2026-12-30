"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { useLang } from "@/i18n/client";
import { localPath } from "@/i18n/config";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** A link that stays in the language of the page. Used everywhere instead of next/link. */
export function SiteLink({ href, ...props }: Props) {
  return <Link href={localPath(useLang(), href)} {...props} />;
}
