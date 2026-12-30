import { OpenChatButton } from "@/components/chat/open-chat-button";
import { CourseDetails } from "@/components/course/course-details";
import { IntakeTable } from "@/components/course/intake-table";
import { ContactSection } from "@/components/forms/contact-section";
import { CoursesData } from "@/components/seo/courses";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { PageHeader } from "@/components/ui/page-header";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { pageMetadata } from "@/lib/page-metadata";
import { getCourses, getPageFaqs } from "@/lib/strapi/content";

export async function generateMetadata() {
  const lang = await getLang();
  return pageMetadata(lang, "/khoa-hoc-ai", PAGES[lang].courses);
}

export default async function CoursesPage() {
  const lang = await getLang();
  const { courses: t, coursePromise, faqs: faqsTitle } = PAGES[lang];
  const [courses, faqs] = await Promise.all([
    getCourses(lang),
    getPageFaqs(lang, "Khóa học AI"),
  ]);

  return (
    <>
      <CoursesData lang={lang} courses={courses} />
      <PageHeader title={t.title}>
        <p>{coursePromise}</p>
        <div className="flex flex-wrap gap-3.5 pt-2">
          <ButtonLink href="#lich">{t.seeDates}</ButtonLink>
          <OpenChatButton>{t.askWhich}</OpenChatButton>
        </div>
      </PageHeader>

      <div className="tone-alt">
        {courses.length > 0 && (
          <section className="wrap section-y">
            <h2 className="title-2">{t.list}</h2>
            <div className="mt-6 border-t border-line">
              {courses.map((course) => (
                <CourseDetails key={course.documentId} course={course} />
              ))}
            </div>
          </section>
        )}
        <section id="lich" className={`wrap pb-24 ${courses.length > 0 ? "" : "pt-20"}`}>
          <h2 className="title-2">{t.dates}</h2>
          <IntakeTable courses={courses} />
        </section>
      </div>

      {faqs.length > 0 && (
        <section className="wrap pt-20">
          <h2 className="title-2">{faqsTitle}</h2>
          <FaqList faqs={faqs} />
        </section>
      )}

      <ContactSection id="dang-ky" title={t.signUp} service="khoa-hoc-ai">
        <p>{t.signUpText}</p>
      </ContactSection>
    </>
  );
}
