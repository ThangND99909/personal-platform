"use client";

import { Children, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { CarouselArrow, CarouselDots } from "@/components/ui/carousel-controls";
import { useUi } from "@/i18n/client";

const SLIDE_MS = 7000;
/** When the next photo starts downloading, so it is ready before its turn. */
const PRELOAD_MS = 3000;
const SWIPE_PX = 48;
/** Raised on narrow screens to clear the text; the narrowest have no room, so swipe or use the dots. */
const ARROW_POSITION = "top-[36%] max-[359px]:hidden xl:top-1/2";

type Props = { label: string; children: React.ReactNode };

/**
 * Slides that change by themselves. They wait while the visitor reads the text or uses the
 * keyboard, and stop for good once the visitor picks a slide.
 */
export function HeroSlider({ label, children }: Props) {
  const { carousel: t } = useUi();
  const slides = Children.toArray(children);
  const count = slides.length;
  const list = useRef<HTMLUListElement>(null);
  const touchStart = useRef({ x: 0, y: 0 });
  const [current, setCurrent] = useState(0);
  /** Later slides are not laid out yet, which keeps their photos from downloading. */
  const [laidOut, setLaidOut] = useState(1);
  const [isStopped, setIsStopped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPlaying = count > 1 && !isStopped && !isHovered && !isFocused;

  useEffect(() => {
    if (!isPlaying || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = (current + 1) % count;
    let isCancelled = false;

    const preload = setTimeout(() => {
      setLaidOut((laid) => Math.max(laid, next + 1));
    }, PRELOAD_MS);
    const advance = setTimeout(async () => {
      const photo = list.current?.children[next]?.querySelector("img");
      // On a slow connection the slide waits for its photo; a broken photo does not block it.
      await photo?.decode().catch(() => undefined);
      if (!isCancelled) setCurrent(next);
    }, SLIDE_MS);

    return () => {
      isCancelled = true;
      clearTimeout(preload);
      clearTimeout(advance);
    };
  }, [count, current, isPlaying]);

  // Next.js keeps this page alive after the visitor leaves it, so forget where the pointer was.
  useLayoutEffect(
    () => () => {
      setIsHovered(false);
      setIsFocused(false);
    },
    [],
  );

  const choose = (index: number) => {
    // A slide can only fade in if the browser has laid it out before.
    flushSync(() => setLaidOut(count));
    list.current?.getBoundingClientRect();
    setIsStopped(true);
    setCurrent((index + count) % count);
  };

  const togglePlaying = () => {
    setIsStopped(!isStopped);
    // The pointer and the focus are still on the button, which must not hold the slides.
    setIsHovered(false);
    setIsFocused(false);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      onPointerOver={({ pointerType, target }) =>
        setIsHovered(
          pointerType === "mouse" && (target as Element).closest("[data-hero-text]") !== null,
        )
      }
      onPointerLeave={() => setIsHovered(false)}
      onFocus={({ target }) => setIsFocused(target.matches(":focus-visible"))}
      onBlur={() => setIsFocused(false)}
      onKeyDown={({ key }) => {
        if (count < 2 || (key !== "ArrowLeft" && key !== "ArrowRight")) return;
        // The focused button may belong to the slide that is about to leave.
        if (list.current?.contains(document.activeElement)) {
          list.current.focus({ preventScroll: true });
        }
        choose(key === "ArrowLeft" ? current - 1 : current + 1);
      }}
      onTouchStart={({ touches }) => {
        touchStart.current = { x: touches[0].clientX, y: touches[0].clientY };
      }}
      onTouchEnd={({ changedTouches }) => {
        const x = changedTouches[0].clientX - touchStart.current.x;
        const y = changedTouches[0].clientY - touchStart.current.y;
        if (count < 2 || Math.abs(x) < SWIPE_PX || Math.abs(x) < Math.abs(y)) return;
        choose(x > 0 ? current - 1 : current + 1);
      }}
      className="relative h-svh min-h-[560px] touch-pan-y overflow-hidden bg-bg-deep text-white"
    >
      <ul ref={list} tabIndex={-1} aria-live={isPlaying ? "off" : "polite"} className="h-full">
        {slides.map((slide, index) => (
          <li
            key={index}
            hidden={index >= laidOut}
            inert={index !== current}
            data-active={index === current || undefined}
            className="hero-slide"
          >
            {slide}
          </li>
        ))}
      </ul>
      {count > 1 && (
        <>
          <CarouselArrow
            direction="previous"
            onClick={() => choose(current - 1)}
            className={ARROW_POSITION}
          />
          <CarouselArrow
            direction="next"
            onClick={() => choose(current + 1)}
            className={ARROW_POSITION}
          />
          {/* On phones the chat button is on the right, so the dots line up with the text. */}
          <div className="absolute bottom-4 left-2.5 z-10 flex drop-shadow-[0_1px_2px_rgb(0_0_0/0.6)] sm:left-1/2 sm:-translate-x-1/2">
            <CarouselDots count={count} current={current} onSelect={choose} />
            <button
              type="button"
              aria-label={isStopped ? t.play : t.pause}
              onClick={togglePlaying}
              className="absolute left-full grid size-11 cursor-pointer place-items-center motion-reduce:hidden"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={isStopped ? "M4 2v12l10-6z" : "M3 2h3.5v12H3zM9.5 2H13v12H9.5z"} />
              </svg>
            </button>
          </div>
        </>
      )}
    </section>
  );
}
