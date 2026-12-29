import Link from "next/link";

import { MediaImage } from "@/components/ui/media-image";
import { formatMonth } from "@/lib/format";
import type { Album } from "@/lib/strapi/content";

export function AlbumCard({ album }: { album: Album }) {
  const { slug, name, cover, location, shotAt } = album;
  const caption = [location, shotAt && formatMonth(shotAt)].filter(Boolean).join(", ");

  return (
    <Link href={`/chup-anh/${slug}`} className="group block no-underline">
      <MediaImage
        media={cover}
        alt={name}
        sizes="(min-width: 1024px) 360px, (min-width: 480px) 50vw, 100vw"
        className="h-auto w-full transition-transform duration-300 motion-safe:group-hover:-translate-y-1.5"
      />
      <span className="mt-3 block font-semibold">{name}</span>
      {caption && <span className="block text-sm text-ink-soft">{caption}</span>}
    </Link>
  );
}
