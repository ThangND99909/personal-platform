"use client";

import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";

import { AlbumGrid } from "./album-grid";

/** Reads the filter from ?loai= so every filtered view can be linked to and shared. */
export function AlbumGridFromUrl(props: Omit<ComponentProps<typeof AlbumGrid>, "selected">) {
  return <AlbumGrid {...props} selected={useSearchParams().get("loai") ?? undefined} />;
}
