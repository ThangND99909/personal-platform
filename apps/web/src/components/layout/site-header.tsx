import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";

import { HeaderFrame } from "./header-frame";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { INFO_LINKS, SERVICE_LINKS } from "./nav";
import { NavLink } from "./nav-link";

export function SiteHeader({ brandName }: { brandName: string }) {
  return (
    <HeaderFrame>
      <div className="wrap flex items-center justify-between gap-8 py-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="Dịch vụ" className="hidden gap-7 lg:flex">
          {SERVICE_LINKS.map(({ href, label }) => (
            <NavLink key={href} href={href}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Link href="/" className="py-2">
          <Logo title={`${brandName}, về trang chủ`} className="w-26 lg:w-32" />
        </Link>
        <nav
          aria-label="Thông tin"
          className="hidden items-center justify-end gap-7 lg:flex"
        >
          {INFO_LINKS.map(({ href, label }) => (
            <NavLink key={href} href={href}>
              {label}
            </NavLink>
          ))}
          <ButtonLink href="/lien-he">Đặt lịch</ButtonLink>
        </nav>
        <MobileMenu />
      </div>
    </HeaderFrame>
  );
}
