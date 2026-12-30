import { Suspense } from "react";

import { LeadForm } from "@/components/forms/lead-form";
import { LeadFormFromUrl } from "@/components/forms/lead-form-from-url";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { UI } from "@/i18n/ui";
import { getContactLinks } from "@/lib/contact-links";
import { pageMetadata } from "@/lib/page-metadata";
import { getCourses, getSoftwareServices } from "@/lib/strapi/content";
import { getSiteSetting } from "@/lib/strapi/site-setting";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMetadata(lang, "/lien-he", PAGES[lang].contact);
}

export default async function ContactPage() {
  const lang = await getLang();
  const { contact: t } = PAGES[lang];
  const [setting, courses, services] = await Promise.all([
    getSiteSetting(lang),
    getCourses(lang),
    getSoftwareServices(lang),
  ]);
  const options = {
    courses: courses.map(({ name }) => name),
    services: services.map(({ name }) => name),
  };
  const links = getContactLinks(setting);

  return (
    <div className="wrap grid gap-[clamp(2rem,5vw,4rem)] pt-10 pb-20 md:grid-cols-[5fr_6fr]">
      <div className="space-y-4">
        <h1 className="title-1">{t.title}</h1>
        <p>
          {t.intro} {t.reply(setting.replyHours)}
        </p>
        <dl className="space-y-4">
          {links.map(({ name, href, label }) => (
            <div key={href}>
              <dt className="text-ink-soft">{name ?? UI[lang].phoneNumber}</dt>
              <dd>
                <a href={href} className="inline-block py-1 underline">
                  {label}
                </a>
              </dd>
            </div>
          ))}
          {setting.area && (
            <div>
              <dt className="text-ink-soft">{t.area}</dt>
              <dd>{setting.area}</dd>
            </div>
          )}
        </dl>
      </div>
      <Suspense fallback={<LeadForm {...options} />}>
        <LeadFormFromUrl {...options} />
      </Suspense>
    </div>
  );
}
