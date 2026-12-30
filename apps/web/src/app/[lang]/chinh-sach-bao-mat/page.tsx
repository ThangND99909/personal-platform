import { PageHeader } from "@/components/ui/page-header";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { getContactLinks } from "@/lib/contact-links";
import { pageMetadata } from "@/lib/page-metadata";
import { getSiteSetting } from "@/lib/strapi/site-setting";

import { getPolicy } from "./policy";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMetadata(lang, "/chinh-sach-bao-mat", PAGES[lang].privacy);
}

export default async function PrivacyPage() {
  const lang = await getLang();
  const setting = await getSiteSetting(lang);
  const { intro, sections } = getPolicy(lang, setting.brandName);

  return (
    <>
      <PageHeader title={PAGES[lang].privacy.metaTitle}>
        <p>{intro}</p>
      </PageHeader>
      <div className="wrap space-y-10 pb-28">
        {sections.map(({ title, body }) => (
          <section key={title} className="max-w-[68ch] space-y-3">
            <h2 className="title-3">{title}</h2>
            {body}
          </section>
        ))}
        {/* Belongs to the last section, about the rights of the visitor. */}
        <ul className="-mt-8">
          {getContactLinks(setting).map(({ kind, href, label }) => (
            <li key={kind}>
              <a href={href} className="inline-block py-1.5 underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
