"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = { href: string; children: React.ReactNode; onClick?: () => void };

export function NavLink({ href, children, onClick }: Props) {
  const isCurrent = usePathname().startsWith(href);

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isCurrent ? "page" : undefined}
      className="block border-b-[1.5px] border-transparent py-3 no-underline hover:border-accent aria-[current]:border-accent lg:py-2"
    >
      {children}
    </Link>
  );
}
