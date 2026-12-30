import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import type { Slide } from "@/lib/strapi/content";

import { HeroSlider } from "./hero-slider";

export async function Hero({ slides }: { slides: Slide[] }) {
  const { home: t } = PAGES[await getLang()];
  const defaultSlide = {
    ...t.defaultSlide,
    id: 0,
    image: null,
    primaryUrl: "/lien-he",
    secondaryUrl: "/chup-anh",
  };
  const items = slides.length > 0 ? slides : [defaultSlide];

  return (
    <HeroSlider label={t.heroLabel}>
      {items.map((slide, index) => {
        const Title = index === 0 ? "h1" : "h2";
        return (
          <div key={slide.id}>
            {slide.image && (
              <MediaImage
                media={slide.image}
                sizes="100vw"
                preload={index === 0}
                className="absolute inset-0 size-full object-cover"
              />
            )}
            {/* Two shades: one for the menu, one that is as tall as the text it keeps readable. */}
            <div className="absolute inset-0 bg-linear-to-b from-black/50 to-transparent to-40%" />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/55 via-65% to-transparent pt-20 pb-22">
              <div className="wrap">
                {/* The slider waits while the mouse is over this block. */}
                <div data-hero-text className="w-fit">
                  <Title className="title-1 hero-rise whitespace-pre-line">{slide.title}</Title>
                  {slide.text && (
                    <p className="hero-rise mt-3 max-w-[46ch] [--rise-order:1]">{slide.text}</p>
                  )}
                  <div className="hero-rise mt-6 flex flex-wrap gap-3.5 [--rise-order:2]">
                    {slide.primaryLabel && slide.primaryUrl && (
                      <ButtonLink href={slide.primaryUrl}>{slide.primaryLabel}</ButtonLink>
                    )}
                    {slide.secondaryLabel && slide.secondaryUrl && (
                      <ButtonLink href={slide.secondaryUrl} variant="outline">
                        {slide.secondaryLabel}
                      </ButtonLink>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </HeroSlider>
  );
}
