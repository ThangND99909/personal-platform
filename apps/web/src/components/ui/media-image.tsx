import Image from "next/image";

import type { Media } from "@/lib/strapi/content";

type Props = {
  media: Media;
  /** Rendered width, so the browser downloads the right size. */
  sizes: string;
  /** Used when the editor left the alternative text empty. */
  alt?: string;
  preload?: boolean;
  className?: string;
};

export function MediaImage({ media, sizes, alt = "", preload, className }: Props) {
  // Originals can be tens of megabytes, so start from Strapi's 2400px version.
  const { url, width, height } = media.formats?.large ?? media;
  const { focalPoint } = media;

  return (
    <Image
      src={url}
      width={width}
      height={height}
      alt={media.alternativeText || alt}
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className={className}
      // Where a photo has to be cropped, the point picked by the editor stays in view.
      style={focalPoint ? { objectPosition: `${focalPoint.x}% ${focalPoint.y}%` } : undefined}
    />
  );
}
