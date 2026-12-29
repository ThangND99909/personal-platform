import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { contactUrl } from "@/lib/services";
import type { PhotoCategory } from "@/lib/strapi/content";

type Props = {
  tagline?: string | null;
  categories: PhotoCategory[];
  hasPrices: boolean;
};

export function PhotoServices({ tagline, categories, hasPrices }: Props) {
  const main = categories.filter(({ isMain }) => isMain);
  const other = categories.filter(({ isMain }) => !isMain);

  return (
    <section id="chup-anh" className="section-y border-t border-line">
      <div className="wrap">
        <div className="space-y-4 text-center">
          <h2 className="title-2">Chụp ảnh</h2>
          {tagline && (
            <p className="font-script text-[clamp(1.35rem,2.4vw,1.8rem)] text-head">{tagline}</p>
          )}
          <div className="flex flex-wrap justify-center gap-3.5">
            <ButtonLink href={contactUrl("chup-anh")}>Đặt lịch chụp</ButtonLink>
            {hasPrices && (
              <ButtonLink href="/chup-anh#bang-gia" variant="outline">
                Xem bảng giá
              </ButtonLink>
            )}
          </div>
        </div>
        <CategoryGrid categories={main} shape="arch aspect-2/3" />
        <CategoryGrid categories={other} shape="aspect-square" />
      </div>
    </section>
  );
}

function CategoryGrid({ categories, shape }: { categories: PhotoCategory[]; shape: string }) {
  if (categories.length === 0) return null;

  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-5">
      {categories.map(({ documentId, name, slug, summary, cover }) => (
        <li key={documentId}>
          <Link href={`/chup-anh?loai=${slug}`} className="group block no-underline">
            <div
              className={`overflow-hidden bg-line transition-transform duration-300 motion-safe:group-hover:-translate-y-1.5 ${shape}`}
            >
              {cover && (
                <MediaImage
                  media={cover}
                  sizes="(min-width: 768px) 265px, 50vw"
                  className="size-full object-cover"
                />
              )}
            </div>
            <span className="mt-3 block font-semibold">{name}</span>
            {summary && <span className="block text-sm text-ink-soft">{summary}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
