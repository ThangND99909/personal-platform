"use client";

import { SiteLink } from "@/components/ui/site-link";
import { useSitePath } from "@/i18n/client";

type Props = { href: string; children: React.ReactNode; onClick?: () => void };

export function NavLink({ href, children, onClick }: Props) {
  const isCurrent = useSitePath().startsWith(href);

  return (
    <SiteLink
      href={href}
      onClick={onClick}
      aria-current={isCurrent ? "page" : undefined}
      className="block border-b-[1.5px] border-transparent py-3 no-underline hover:border-accent aria-[current]:border-accent lg:py-2"
    >
      {children}
    </SiteLink>
  );
}
