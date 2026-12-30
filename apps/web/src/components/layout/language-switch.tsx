"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

import { useLang, useSitePath } from "@/i18n/client";
import { LANGS, localPath, otherLang } from "@/i18n/config";

/** Written in the language it leads to, for visitors who cannot read the current one. */
const LABELS = { vi: "Chuyển sang tiếng Việt", en: "Switch to English" };

/** The other language is a new page with its own switch, so focus has to be handed over. */
let isSwitching = false;

/** Shows both languages; pressing anywhere on it opens this same page in the other one. */
export function LanguageSwitch() {
  return (
    <Suspense fallback={<SwitchLink />}>
      <SwitchLinkWithQuery />
    </Suspense>
  );
}

/** Keeps the album filter or the service already picked in the contact form. */
function SwitchLinkWithQuery() {
  const query = useSearchParams().toString();
  return <SwitchLink query={query && `?${query}`} />;
}

function SwitchLink({ query = "" }: { query?: string }) {
  const lang = useLang();
  const path = useSitePath();
  const other = otherLang(lang);
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!isSwitching) return;
    isSwitching = false;
    link.current?.focus();
  }, []);

  return (
    <Link
      ref={link}
      onNavigate={() => {
        isSwitching = true;
      }}
      href={localPath(other, path + query)}
      hrefLang={other}
      lang={other}
      title={LABELS[other]}
      scroll={false}
      // The invisible edge makes the target as tall as the buttons next to it.
      className="relative flex shrink-0 rounded-full border-[1.5px] border-current p-0.5 text-sm font-semibold no-underline before:absolute before:-inset-1.5"
    >
      {LANGS.map((code) => (
        <span
          key={code}
          className={`grid h-8 w-8.5 place-items-center rounded-full uppercase ${code === lang ? "bg-current" : ""}`}
        >
          <span className={code === lang ? "text-(--on-current)" : ""}>{code}</span>
        </span>
      ))}
      <span className="sr-only">{LABELS[other]}</span>
    </Link>
  );
}
