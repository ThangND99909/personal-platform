"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { MediaImage } from "@/components/ui/media-image";
import { useUi } from "@/i18n/client";
import type { Media } from "@/lib/strapi/content";

const ROW_HEIGHT = 300;

/** Rows of uncropped photos in the editor's order; a click opens the photo full screen. */
export function Gallery({ photos, title }: { photos: Media[]; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [openAt, setOpenAt] = useState<number | null>(null);

  const { gallery: t } = useUi();
  const altFor = (index: number) => t.photo(title, index + 1);

  return (
    <>
      <ul className="flex flex-wrap gap-3">
        {photos.map((photo, index) => {
          const ratio = photo.width / photo.height;
          return (
            // Growing in proportion to the aspect ratio gives every photo in a row the same height.
            <li key={photo.url} style={{ flex: `${ratio} 1 ${ratio * ROW_HEIGHT}px` }}>
              <button
                type="button"
                aria-label={t.enlarge(altFor(index))}
                onClick={() => {
                  // Open first: the carousel needs a visible parent to scroll to the right photo.
                  dialog.current?.showModal();
                  setOpenAt(index);
                }}
                className="block w-full cursor-zoom-in"
              >
                <MediaImage
                  media={photo}
                  alt={altFor(index)}
                  sizes="(min-width: 1120px) 560px, 100vw"
                  className="h-auto w-full"
                />
              </button>
            </li>
          );
        })}
        {/* Takes up the rest of the last row so its photos do not stretch. */}
        <li aria-hidden="true" className="grow-[10] basis-0" />
      </ul>

      <dialog
        ref={dialog}
        aria-label={t.viewer(title)}
        onClose={() => setOpenAt(null)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/90 text-white backdrop:bg-black/60"
      >
        {openAt !== null && (
          <Carousel
            label={title}
            start={openAt}
            indicator="count"
            trackClassName="h-dvh"
            slideClassName="grid w-full place-items-center px-4 py-16 sm:px-18"
          >
            {photos.map((photo, index) => (
              <MediaImage
                key={photo.url}
                media={photo}
                alt={altFor(index)}
                sizes="100vw"
                className="max-h-[calc(100dvh-8rem)] w-auto max-w-full object-contain"
              />
            ))}
          </Carousel>
        )}
        <form method="dialog" className="absolute top-2 right-3 z-20">
          <Button variant="outline">{t.close}</Button>
        </form>
      </dialog>
    </>
  );
}
