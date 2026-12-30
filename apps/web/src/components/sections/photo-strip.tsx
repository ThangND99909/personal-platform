import { Carousel } from "@/components/ui/carousel";
import { MediaImage } from "@/components/ui/media-image";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import type { Media } from "@/lib/strapi/content";

export async function PhotoStrip({ photos }: { photos: Media[] }) {
  const { home: t } = PAGES[await getLang()];

  return (
    <Carousel
      label={t.stripLabel}
      trackClassName="gap-3"
      slideClassName="h-[clamp(260px,46vw,500px)] w-[min(70vw,760px)]"
    >
      {photos.map((photo) => (
        <MediaImage
          key={photo.url}
          media={photo}
          alt={t.stripPhoto}
          sizes="(min-width: 1086px) 760px, 70vw"
          className="size-full object-cover"
        />
      ))}
    </Carousel>
  );
}
