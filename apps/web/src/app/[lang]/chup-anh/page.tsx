import { Suspense } from "react";

import { OpenChatButton } from "@/components/chat/open-chat-button";
import { AlbumGrid } from "@/components/photo/album-grid";
import { AlbumGridFromUrl } from "@/components/photo/album-grid-from-url";
import { PackageList } from "@/components/photo/package-list";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { PageHeader } from "@/components/ui/page-header";
import { Steps } from "@/components/ui/steps";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { pageMetadata } from "@/lib/page-metadata";
import { contactUrl } from "@/lib/services";
import { getAlbums, getPageFaqs, getPhotoCategories, getPhotoPackages } from "@/lib/strapi/content";
import { getSiteSetting } from "@/lib/strapi/site-setting";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMetadata(lang, "/chup-anh", PAGES[lang].photography);
}

export default async function PhotographyPage() {
  const lang = await getLang();
  const { photography: t, photoSteps, faqs: faqsTitle } = PAGES[lang];
  const [{ photoNotice }, albums, categories, packages, faqs] = await Promise.all([
    getSiteSetting(lang),
    getAlbums(lang),
    getPhotoCategories(lang),
    getPhotoPackages(lang),
    getPageFaqs(lang, "Chụp ảnh"),
  ]);
  const filters = categories.filter(({ slug }) =>
    albums.some(({ category }) => category?.slug === slug),
  );

  return (
    <>
      <PageHeader title={photoNotice ? t.sampleTitle : t.title}>
        <p>
          {photoNotice || t.intro} {t.chooseType}
        </p>
      </PageHeader>

      <section aria-label={t.listLabel} className="wrap pb-16">
        {albums.length > 0 ? (
          <Suspense fallback={<AlbumGrid albums={albums} filters={filters} />}>
            <AlbumGridFromUrl albums={albums} filters={filters} />
          </Suspense>
        ) : (
          <p>{t.empty}</p>
        )}
      </section>

      {packages.length > 0 && (
        <section id="bang-gia" className="section-y border-t border-line">
          <div className="wrap">
            <h2 className="title-2">{t.prices}</h2>
            <PackageList packages={packages} />
          </div>
        </section>
      )}

      <section className="section-y border-t border-line">
        <div className="wrap">
          <h2 className="title-2">{t.howItWorks}</h2>
          <Steps steps={photoSteps} />
        </div>
      </section>

      <section className="wrap pb-20">
        {faqs.length > 0 && (
          <>
            <h2 className="title-2">{faqsTitle}</h2>
            <FaqList faqs={faqs} />
          </>
        )}
        <div className="mt-8 flex flex-wrap gap-3.5">
          <ButtonLink href={contactUrl("chup-anh")}>{t.book}</ButtonLink>
          <OpenChatButton>{t.askMore}</OpenChatButton>
        </div>
      </section>
    </>
  );
}
