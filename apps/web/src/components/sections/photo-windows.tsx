"use client";

import { type CSSProperties, useEffect, useId, useRef, useState } from "react";

import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { SiteLink } from "@/components/ui/site-link";
import { useUi } from "@/i18n/client";
import { contactUrl } from "@/lib/services";
import type { PhotoCategory } from "@/lib/strapi/content";

import styles from "./photo-windows.module.css";
import { fitWindow } from "./window-fit";

/** The main categories as arched windows. One can be open at a time. */
export function PhotoWindows({ categories }: { categories: PhotoCategory[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  /** The shutters peek open once to show that they can, unless the visitor already knows. */
  const [hint, setHint] = useState<"waiting" | "playing" | "done">("waiting");

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setHint((current) => (current === "waiting" ? "playing" : current));
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    if (list.current) observer.observe(list.current);
    return () => observer.disconnect();
  }, []);

  const open = (slug: string | null) => {
    setOpenSlug(slug);
    setHint("done");
  };

  return (
    <ul
      ref={list}
      data-hint={hint === "playing" || undefined}
      className={`${styles.list} mt-8 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-5`}
    >
      {categories.map((category, index) => (
        <li key={category.documentId} style={order(index)}>
          <PhotoWindow
            category={category}
            isOpen={category.slug === openSlug}
            onOpen={() => open(category.slug)}
            onClose={() => open(null)}
          />
          <SiteLink
            href={albumsUrl(category)}
            className="mt-3 block no-underline underline-offset-4 hover:underline"
          >
            <span className="font-semibold">{category.name}</span>
          </SiteLink>
          {category.summary && (
            <span className="block text-sm text-ink-soft">{category.summary}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

type WindowProps = {
  category: PhotoCategory;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
};

function PhotoWindow({ category, isOpen, onOpen, onClose }: WindowProps) {
  const { name, summary, intro, cover } = category;
  const { windows: t } = useUi();
  const roomId = useId();
  /** The place in the grid; it stays put while the window grows out of it. */
  const place = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [fit, setFit] = useState<CSSProperties>();

  const measure = () => {
    const { clientWidth: width, clientHeight: height } = document.documentElement;
    const { grow, shift, lift, scroll } = fitWindow(place.current!.getBoundingClientRect(), {
      width,
      height,
    });
    setFit({ "--grow": grow, "--shift": `${shift}px`, "--lift": `${-lift}px` } as CSSProperties);
    return scroll;
  };

  const open = () => {
    window.scrollBy({ top: measure() });
    onOpen();
  };

  const close = () => {
    onClose();
    toggle.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!isOpen) return;
    const listeners = new AbortController();
    const { signal } = listeners;

    // A finger that scrolls the page sends no pointerup, so scrolling does not close the window.
    document.addEventListener(
      "pointerup",
      ({ target }) => {
        if (!place.current?.contains(target as Node)) onClose();
      },
      { signal },
    );
    document.addEventListener("keydown", ({ key }) => key === "Escape" && close(), { signal });
    window.addEventListener("resize", measure, { signal });
    return () => listeners.abort();
    // No dependency list: the listeners should always call the latest handlers.
  });

  return (
    <div
      ref={place}
      className="relative aspect-2/3"
      onBlur={({ currentTarget, relatedTarget }) => {
        // The open window covers its neighbours, so it closes when the keyboard moves on to them.
        if (relatedTarget && !currentTarget.contains(relatedTarget)) onClose();
      }}
    >
      <div className={styles.window} style={fit} data-open={isOpen || undefined}>
        <button
          ref={toggle}
          type="button"
          aria-expanded={isOpen}
          aria-controls={roomId}
          aria-label={t.open(name)}
          className={styles.shutters}
          onClick={isOpen ? close : open}
        >
          {["left", "right"].map((side) => (
            <span key={side} className={styles.shutter}>
              <span className={styles.photo}>
                {cover && <MediaImage media={cover} sizes="(min-width: 768px) 265px, 50vw" />}
              </span>
              <span className={styles.wood} />
            </span>
          ))}
        </button>
        <div id={roomId} inert={!isOpen} className={`tone-paper ${styles.room}`}>
          <div className={styles.scene}>
            {cover && <MediaImage media={cover} sizes="320px" />}
          </div>
          <button
            type="button"
            aria-label={t.close}
            className={`${styles.rise} absolute top-4 left-1/2 -ml-5.5 grid size-11 cursor-pointer place-items-center rounded-full bg-bg/80 hover:bg-bg`}
            onClick={close}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-4.5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
          <h3 className={`${styles.rise} px-5 font-display text-3xl font-light`}>{name}</h3>
          <p className={`${styles.rise} px-6 pt-1 text-[0.95rem] leading-relaxed text-balance`} style={order(1)}>
            {intro || summary}
          </p>
          <div
            className={`${styles.rise} mt-auto flex flex-wrap justify-center gap-2.5 px-5 pt-3 pb-6`}
            style={order(2)}
          >
            <ButtonLink href={albumsUrl(category)}>{t.albums}</ButtonLink>
            <ButtonLink href={contactUrl("chup-anh", name)} variant="outline">
              {t.book}
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}

const albumsUrl = ({ slug }: PhotoCategory) => `/chup-anh?loai=${slug}`;

/** Makes neighbours move one after the other. */
const order = (index: number) => ({ "--order": index }) as CSSProperties;
