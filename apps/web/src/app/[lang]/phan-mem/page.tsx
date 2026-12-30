import { OpenChatButton } from "@/components/chat/open-chat-button";
import { ContactSection } from "@/components/forms/contact-section";
import { ProjectList } from "@/components/software/project-list";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { PageHeader } from "@/components/ui/page-header";
import { Steps } from "@/components/ui/steps";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { pageMetadata } from "@/lib/page-metadata";
import { getPageFaqs, getProjects } from "@/lib/strapi/content";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMetadata(lang, "/phan-mem", PAGES[lang].software);
}

export default async function SoftwarePage() {
  const lang = await getLang();
  const { software: t, softwarePromise, softwareSteps, faqs: faqsTitle } = PAGES[lang];
  const [projects, faqs] = await Promise.all([
    getProjects(lang),
    getPageFaqs(lang, "Phần mềm"),
  ]);

  return (
    <>
      <PageHeader title={t.title}>
        <p>
          {t.intro} {softwarePromise}
        </p>
        <div className="flex flex-wrap gap-3.5 pt-2">
          <ButtonLink href="#bao-gia">{t.quote}</ButtonLink>
          <OpenChatButton>{t.tryChat}</OpenChatButton>
        </div>
      </PageHeader>

      {projects.length > 0 && (
        <section className="tone-alt section-y">
          <div className="wrap">
            <h2 className="title-2">{t.projects}</h2>
            <ProjectList projects={projects} />
          </div>
        </section>
      )}

      <section className="wrap section-y">
        <h2 className="title-2">{t.howItWorks}</h2>
        <Steps steps={softwareSteps} />
      </section>

      {faqs.length > 0 && (
        <section className="wrap pb-20">
          <h2 className="title-2">{faqsTitle}</h2>
          <FaqList faqs={faqs} />
        </section>
      )}

      <div className="border-t border-line">
        <ContactSection id="bao-gia" title={t.quote} service="phan-mem">
          <p>{t.quoteText}</p>
        </ContactSection>
      </div>
    </>
  );
}
