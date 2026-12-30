import { SiteLink } from "@/components/ui/site-link";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { UI } from "@/i18n/ui";
import { getContactLinks } from "@/lib/contact-links";
import type { SiteSetting } from "@/lib/strapi/site-setting";

import { getServiceLinks } from "./nav";

export async function SiteFooter({ setting }: { setting: SiteSetting }) {
  const lang = await getLang();
  const { footer: t } = PAGES[lang];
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
        <FooterList title={t.services} links={getServiceLinks(UI[lang])} />
        <FooterList
          title={t.contact}
          links={
            contacts.length > 0
              ? contacts
              : [{ href: "/lien-he", label: t.sendRequest }]
          }
        />
      </div>
      <div className="wrap mt-8 border-t border-white/20 pt-4">
        <SiteLink href="/chinh-sach-bao-mat" className="inline-block py-1.5 hover:underline">
          {UI[lang].privacyPolicy}
        </SiteLink>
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
            <SiteLink href={href} className="inline-block py-1.5 hover:underline">
              {label}
            </SiteLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
