"use client";

import { Children, useLayoutEffect, useRef, useState } from "react";

import { CarouselArrow, CarouselDots } from "./carousel-controls";

type Props = {
  label: string;
  children: React.ReactNode;
  /** Classes for each slide, mainly its width. */
  slideClassName: string;
  trackClassName?: string;
  /** Slide to show first. */
  start?: number;
  /** Dots suit a few slides, a counter suits many. */
  indicator?: "dots" | "count";
};

/** Swipeable row with arrows at both edges; the left and right keys work too. */
export function Carousel({
  label,
  children,
  slideClassName,
  trackClassName = "",
  start = 0,
  indicator = "dots",
}: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(start);
  const slides = Children.toArray(children);

  useLayoutEffect(() => {
    const list = track.current;
    const slide = list?.children[start] as HTMLElement | undefined;
    if (list && slide && start > 0) {
      list.scrollTo({ left: slide.offsetLeft, behavior: "instant" });
    }
  }, [start]);

  const goTo = (index: number) => {
    const list = track.current;
    const target = (index + slides.length) % slides.length;
    const slide = list?.children[target] as HTMLElement | undefined;
    if (!list || !slide) return;
    list.scrollTo({
      left: slide.offsetLeft - (list.clientWidth - slide.clientWidth) / 2,
    });
    setCurrent(target);
  };

  const followScroll = () => {
    const list = track.current;
    // A page that Next.js keeps hidden has no width and would report slide 0.
    if (!list || list.clientWidth === 0) return;
    const middle = list.scrollLeft + list.clientWidth / 2;
    const distances = Array.from(list.children, (child) => {
      const { offsetLeft, clientWidth } = child as HTMLElement;
      return Math.abs(offsetLeft + clientWidth / 2 - middle);
    });
    setCurrent(distances.indexOf(Math.min(...distances)));
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") goTo(current - 1);
        if (event.key === "ArrowRight") goTo(current + 1);
      }}
      className="relative text-white"
    >
      <ul
        ref={track}
        // Lets keyboards scroll the row in browsers that do not do so by themselves.
        tabIndex={0}
        onScrollEnd={followScroll}
        className={`relative flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth ${trackClassName}`}
      >
        {slides.map((slide, index) => (
          <li key={index} className={`shrink-0 snap-center ${slideClassName}`}>
            {slide}
          </li>
        ))}
      </ul>
      {slides.length > 1 && (
        <>
          <CarouselArrow direction="previous" onClick={() => goTo(current - 1)} />
          <CarouselArrow direction="next" onClick={() => goTo(current + 1)} />
          <div className="absolute inset-x-0 bottom-4 z-10 flex justify-center drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)]">
            {indicator === "count" ? (
              <p aria-live="polite">
                {current + 1} / {slides.length}
              </p>
            ) : (
              <CarouselDots count={slides.length} current={current} onSelect={goTo} />
            )}
          </div>
        </>
      )}
    </section>
  );
}
