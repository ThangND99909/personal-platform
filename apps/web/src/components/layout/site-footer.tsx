import Link from "next/link";

import { getContactLinks } from "@/lib/contact-links";
import type { SiteSetting } from "@/lib/strapi/site-setting";

import { SERVICE_LINKS } from "./nav";

export function SiteFooter({ setting }: { setting: SiteSetting }) {
  const contacts = getContactLinks(setting);

  return (
    <footer className="bg-bg-deep py-14 pb-28 text-[#f1f3f0]">
      <div className="wrap grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-[40ch] space-y-3">
          <h2 className="text-lg font-semibold">{setting.brandName}</h2>
          {setting.tagline && <p>{setting.tagline}</p>}
          {setting.area && <p>{setting.area}</p>}
          {setting.replyHours && <p>{setting.replyHours}</p>}
          {setting.photoNotice && <p className="text-sm">{setting.photoNotice}</p>}
        </div>
        <FooterList title="Dịch vụ" links={SERVICE_LINKS} />
        <FooterList
          title="Liên hệ"
          links={
            contacts.length > 0
              ? contacts
              : [{ href: "/lien-he", label: "Gửi yêu cầu" }]
          }
        />
      </div>
      <div className="wrap mt-8 border-t border-white/20 pt-4">
        <Link href="/chinh-sach-bao-mat" className="inline-block py-1.5 hover:underline">
          Chính sách bảo mật
        </Link>
      </div>
    </footer>
  );
}

type ListProps = { title: string; links: { href: string; label: string }[] };

function FooterList({ title, links }: ListProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul>
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="inline-block py-1.5 hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
