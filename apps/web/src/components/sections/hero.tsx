import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import type { Slide } from "@/lib/strapi/content";

import { HeroSlider } from "./hero-slider";

/** Shown until the first slide is added in Strapi. */
const DEFAULT_SLIDE = {
  id: 0,
  image: null,
  title: "Chụp ảnh cưới, kỷ yếu.\nDạy AI. Làm phần mềm.",
  text: "Xem ảnh đã chụp, lịch khai giảng và các dự án đã làm, rồi chọn cách liên hệ tiện nhất.",
  primaryLabel: "Đặt lịch chụp",
  primaryUrl: "/lien-he",
  secondaryLabel: "Xem bộ ảnh",
  secondaryUrl: "/chup-anh",
};

export function Hero({ slides }: { slides: Slide[] }) {
  const items = slides.length > 0 ? slides : [DEFAULT_SLIDE];

  return (
    <HeroSlider label="Ảnh nổi bật">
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
            <div className="absolute inset-0 bg-linear-to-b from-black/50 via-black/10 via-40% to-black/75" />
            <div className="absolute inset-x-0 bottom-22">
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
