import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Gallery } from "@/components/photo/gallery";
import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { SiteLink } from "@/components/ui/site-link";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { formatMonth } from "@/lib/format";
import { OPEN_GRAPH_LOCALE, pageMetadata } from "@/lib/page-metadata";
import { contactUrl } from "@/lib/services";
import { getAlbumPhotos, getAlbums } from "@/lib/strapi/content";
import { getSiteSetting } from "@/lib/strapi/site-setting";

/**
 * An album added after the build is rendered in full on its first visit, then kept. Without this,
 * Next.js first sends an empty shell, which fails here because the header needs the address.
 */
export const ensureStatic = "navigation";
/** Opening such an album may wait for that first render. */
export const instant = false;

/** ensureStatic needs at least one path, also when there are no albums yet. */
const NO_ALBUM = "-";

export async function generateStaticParams() {
  const albums = await getAlbums(await getLang());
  return albums.length > 0 ? albums.map(({ slug }) => ({ slug })) : [{ slug: NO_ALBUM }];
}

/** Looks the address up in the full list, so made-up addresses never reach Strapi. */
async function findAlbum(params: Promise<{ slug: string }>) {
  const lang = await getLang();
  const [{ slug }, albums] = await Promise.all([params, getAlbums(lang)]);
  const index = albums.findIndex((album) => album.slug === slug);
  if (index === -1) notFound();

  const next = albums[(index + 1) % albums.length];
  return { lang, t: PAGES[lang].album, album: albums[index], next: next === albums[index] ? null : next };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/chup-anh/[slug]">): Promise<Metadata> {
  const { lang, t, album } = await findAlbum(params);
  const { url, width, height } = album.cover.formats?.large ?? album.cover;
  return {
    ...pageMetadata(lang, `/chup-anh/${album.slug}`, {
      metaTitle: album.name,
      metaDescription: album.story?.slice(0, 160) || t.metaDescription(album.name),
    }),
    openGraph: {
      type: "article",
      locale: OPEN_GRAPH_LOCALE[lang],
      images: [{ url, width, height }],
    },
  };
}

export default async function AlbumPage({ params }: PageProps<"/[lang]/chup-anh/[slug]">) {
  const { lang, t, album, next } = await findAlbum(params);
  const [photos, { photoNotice }] = await Promise.all([
    getAlbumPhotos(album.documentId, lang),
    getSiteSetting(lang),
  ]);
  const facts = [
    [t.type, album.category?.name],
    [t.location, album.location],
    [t.date, album.shotAt && formatMonth(album.shotAt, lang)],
  ].filter(([, value]) => value);

  return (
    <>
      <header className="wrap space-y-4 pt-10 pb-12">
        <p>
          <SiteLink href="/chup-anh" className="inline-block py-1 underline">
            {t.all}
          </SiteLink>
        </p>
        <h1 className="title-1">{album.name}</h1>
        {album.story && <p className="max-w-[58ch] whitespace-pre-line">{album.story}</p>}
        {photoNotice && <p className="max-w-[58ch] text-ink-soft">{photoNotice}</p>}
        <dl className="flex flex-wrap gap-x-12 gap-y-4 pt-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-ink-soft">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section aria-label={t.photosLabel} className="wrap">
        <Gallery photos={photos.length > 0 ? photos : [album.cover]} title={album.name} />
      </section>

      <section className="wrap section-y grid items-center gap-[clamp(2rem,5vw,4rem)] md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="title-2">{t.ctaTitle}</h2>
          <p>{t.ctaText}</p>
          <ButtonLink href={contactUrl("chup-anh", album.name)}>{t.book}</ButtonLink>
        </div>
        {next && (
          <SiteLink href={`/chup-anh/${next.slug}`} className="block no-underline">
            <MediaImage
              media={next.cover}
              sizes="(min-width: 768px) 530px, 100vw"
              className="aspect-video w-full object-cover"
            />
            <span className="mt-3 block font-semibold">{t.next(next.name)}</span>
          </SiteLink>
        )}
      </section>
    </>
  );
}
