import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { SiteLink } from "@/components/ui/site-link";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { contactUrl } from "@/lib/services";
import type { PhotoCategory } from "@/lib/strapi/content";

import { PhotoWindows } from "./photo-windows";

type Props = {
  tagline?: string | null;
  categories: PhotoCategory[];
  hasPrices: boolean;
};

export async function PhotoServices({ tagline, categories, hasPrices }: Props) {
  const { home: t } = PAGES[await getLang()];
  const main = categories.filter(({ isMain }) => isMain);
  const other = categories.filter(({ isMain }) => !isMain);

  return (
    // Open shutters may reach past the edge of a phone screen.
    <section id="chup-anh" className="section-y overflow-x-clip border-t border-line">
      <div className="wrap">
        <div className="space-y-4 text-center">
          <h2 className="title-2">{t.photoTitle}</h2>
          {tagline && (
            <p className="font-script text-[clamp(1.35rem,2.4vw,1.8rem)] text-head">{tagline}</p>
          )}
          <div className="flex flex-wrap justify-center gap-3.5">
            <ButtonLink href={contactUrl("chup-anh")}>{t.bookPhotos}</ButtonLink>
            {hasPrices && (
              <ButtonLink href="/chup-anh#bang-gia" variant="outline">
                {t.seePrices}
              </ButtonLink>
            )}
          </div>
        </div>
        {main.length > 0 && <PhotoWindows categories={main} />}
        {other.length > 0 && <CategoryTiles categories={other} />}
      </div>
    </section>
  );
}

function CategoryTiles({ categories }: { categories: PhotoCategory[] }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-5">
      {categories.map(({ documentId, name, slug, summary, cover }) => (
        <li key={documentId}>
          <SiteLink href={`/chup-anh?loai=${slug}`} className="group block no-underline">
            <div className="aspect-square overflow-hidden bg-line transition-transform duration-300 motion-safe:group-hover:-translate-y-1.5">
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
          </SiteLink>
        </li>
      ))}
    </ul>
  );
}
