"use client";

import { useState } from "react";

import { ButtonLink } from "@/components/ui/button";
import { useUi } from "@/i18n/client";

import { getInfoLinks, getServiceLinks } from "./nav";
import { NavLink } from "./nav-link";

export function MobileMenu() {
  const t = useUi();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div
      className="lg:hidden"
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="min-h-12 cursor-pointer rounded-full border-[1.5px] border-current px-5 font-semibold"
      >
        {open ? t.nav.close : t.nav.open}
      </button>
      <nav
        id="mobile-menu"
        aria-label={t.nav.main}
        hidden={!open}
        className="absolute inset-x-0 top-full z-10 border-y border-line bg-bg px-5 pt-2 pb-6 text-lg text-ink shadow-xl"
      >
        {[...getServiceLinks(t), ...getInfoLinks(t)].map(({ href, label }) => (
          <NavLink key={href} href={href} onClick={close}>
            {label}
          </NavLink>
        ))}
        <ButtonLink href="/lien-he" onClick={close} className="mt-4 w-full">
          {t.nav.book}
        </ButtonLink>
      </nav>
    </div>
  );
}
