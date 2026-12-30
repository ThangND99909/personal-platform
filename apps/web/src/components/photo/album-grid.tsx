"use client";

import { SiteLink } from "@/components/ui/site-link";
import { useUi } from "@/i18n/client";
import type { Album } from "@/lib/strapi/content";

import { AlbumCard } from "./album-card";

type Props = { albums: Album[]; filters: { name: string; slug: string }[]; selected?: string };

/** Albums keep the shape of their cover photo, so nobody gets cropped out. */
export function AlbumGrid({ albums, filters, selected }: Props) {
  const { albums: t } = useUi();
  const current = filters.some(({ slug }) => slug === selected) ? selected : undefined;
  const shown = current ? albums.filter(({ category }) => category?.slug === current) : albums;

  return (
    <>
      {filters.length > 1 && (
        <nav aria-label={t.filter} className="mb-8 flex flex-wrap gap-2.5">
          <FilterLink isCurrent={!current}>{t.all}</FilterLink>
          {filters.map(({ name, slug }) => (
            <FilterLink key={slug} slug={slug} isCurrent={slug === current}>
              {name}
            </FilterLink>
          ))}
        </nav>
      )}
      <ul className="columns-1 gap-5 min-[480px]:columns-2 lg:columns-3">
        {shown.map((album) => (
          <li key={album.documentId} className="mb-7 break-inside-avoid">
            <AlbumCard album={album} />
          </li>
        ))}
      </ul>
    </>
  );
}

type FilterProps = { slug?: string; isCurrent: boolean; children: React.ReactNode };

function FilterLink({ slug, isCurrent, children }: FilterProps) {
  return (
    <SiteLink
      href={slug ? `/chup-anh?loai=${slug}` : "/chup-anh"}
      scroll={false}
      aria-current={isCurrent ? "true" : undefined}
      className="grid min-h-11 place-items-center rounded-full border-[1.5px] border-line px-4.5 no-underline aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:font-semibold aria-[current]:text-on-accent"
    >
      {children}
    </SiteLink>
  );
}
