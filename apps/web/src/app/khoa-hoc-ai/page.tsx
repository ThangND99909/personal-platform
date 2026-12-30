import type { Metadata } from "next";

import { OpenChatButton } from "@/components/chat/open-chat-button";
import { CourseDetails } from "@/components/course/course-details";
import { IntakeTable } from "@/components/course/intake-table";
import { ContactSection } from "@/components/forms/contact-section";
import { CoursesData } from "@/components/seo/courses";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { PageHeader } from "@/components/ui/page-header";
import { COURSE_PROMISE } from "@/lib/how-it-works";
import { getCourses, getFaqs } from "@/lib/strapi/content";

export const metadata: Metadata = {
  title: "Khóa học AI",
  description: "Nội dung từng buổi, học phí và lịch khai giảng các khóa học AI thực hành.",
  alternates: { canonical: "/khoa-hoc-ai" },
};

export default async function CoursesPage() {
  const [courses, allFaqs] = await Promise.all([getCourses(), getFaqs()]);
  const faqs = allFaqs.filter(({ service, showOnSite }) => showOnSite && service === "Khóa học AI");

  return (
    <>
      <CoursesData courses={courses} />
      <PageHeader title="Học dùng AI vào việc bạn đang làm">
        <p>{COURSE_PROMISE}</p>
        <div className="flex flex-wrap gap-3.5 pt-2">
          <ButtonLink href="#lich">Xem lịch khai giảng</ButtonLink>
          <OpenChatButton>Hỏi khóa nào hợp với mình</OpenChatButton>
        </div>
      </PageHeader>

      <div className="tone-alt">
        {courses.length > 0 && (
          <section className="wrap section-y">
            <h2 className="title-2">Các khóa học</h2>
            <div className="mt-6 border-t border-line">
              {courses.map((course) => (
                <CourseDetails key={course.documentId} course={course} />
              ))}
            </div>
          </section>
        )}
        <section id="lich" className={`wrap pb-24 ${courses.length > 0 ? "" : "pt-20"}`}>
          <h2 className="title-2">Lịch khai giảng</h2>
          <IntakeTable courses={courses} />
        </section>
      </div>

      {faqs.length > 0 && (
        <section className="wrap pt-20">
          <h2 className="title-2">Câu hỏi thường gặp</h2>
          <FaqList faqs={faqs} />
        </section>
      )}

      <ContactSection id="dang-ky" title="Đăng ký học" service="khoa-hoc-ai">
        <p>Để lại thông tin, mình sẽ gọi lại để xác nhận lớp và học phí.</p>
      </ContactSection>
    </>
  );
}
