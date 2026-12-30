import { ButtonLink } from "@/components/ui/button";
import { SiteLink } from "@/components/ui/site-link";
import { getLang } from "@/i18n/server";
import { UI } from "@/i18n/ui";

import { HeaderFrame } from "./header-frame";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { getInfoLinks, getServiceLinks } from "./nav";
import { NavLink } from "./nav-link";

export async function SiteHeader({ brandName }: { brandName: string }) {
  const t = UI[await getLang()];

  return (
    <HeaderFrame>
      <div className="wrap flex items-center justify-between gap-3 py-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
        <nav aria-label={t.nav.services} className="hidden gap-5 lg:flex xl:gap-7">
          {getServiceLinks(t).map(({ href, label }) => (
            <NavLink key={href} href={href}>
              {label}
            </NavLink>
          ))}
        </nav>
        <SiteLink href="/" data-home className="min-w-0 py-2">
          <Logo title={t.nav.home(brandName)} className="w-26 max-w-full lg:w-32" />
        </SiteLink>
        <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-3 lg:gap-5 xl:gap-7">
          <nav aria-label={t.nav.info} className="hidden gap-5 lg:flex xl:gap-7">
            {getInfoLinks(t).map(({ href, label }) => (
              <NavLink key={href} href={href}>
                {label}
              </NavLink>
            ))}
          </nav>
          <LanguageSwitch />
          <ButtonLink href="/lien-he" className="max-lg:hidden">
            {t.nav.book}
          </ButtonLink>
          <MobileMenu />
        </div>
      </div>
    </HeaderFrame>
  );
}
