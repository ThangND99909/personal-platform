import { Carousel } from "@/components/ui/carousel";
import { MediaImage } from "@/components/ui/media-image";
import type { Media } from "@/lib/strapi/content";

export function PhotoStrip({ photos }: { photos: Media[] }) {
  return (
    <Carousel
      label="Dải ảnh"
      trackClassName="gap-3"
      slideClassName="h-[clamp(260px,46vw,500px)] w-[min(70vw,760px)]"
    >
      {photos.map((photo) => (
        <MediaImage
          key={photo.url}
          media={photo}
          alt="Ảnh giới thiệu"
          sizes="(min-width: 1086px) 760px, 70vw"
          className="size-full object-cover"
        />
      ))}
    </Carousel>
  );
}
