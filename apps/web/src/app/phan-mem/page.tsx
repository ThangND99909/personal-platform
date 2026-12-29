import type { Metadata } from "next";

import { OpenChatButton } from "@/components/chat/open-chat-button";
import { ContactSection } from "@/components/forms/contact-section";
import { ProjectList } from "@/components/software/project-list";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { PageHeader } from "@/components/ui/page-header";
import { Steps } from "@/components/ui/steps";
import { getFaqs, getProjects } from "@/lib/strapi/content";

export const metadata: Metadata = {
  title: "Thiết kế phần mềm, website, chatbot",
  description: "Website, phần mềm quản lý và chatbot cho cửa hàng, công ty nhỏ. Xem dự án đã làm và nhận báo giá.",
  alternates: { canonical: "/phan-mem" },
};

const STEPS = [
  { title: "Nghe việc", text: "Xem bạn đang làm thủ công ở đâu." },
  { title: "Vẽ thử", text: "Có bản xem trước để sửa trước khi viết mã." },
  { title: "Làm từng phần", text: "Mỗi giai đoạn có bản chạy được để dùng thử." },
  { title: "Bàn giao", text: "Hướng dẫn dùng, bảo hành, mã nguồn." },
];

export default async function SoftwarePage() {
  const [projects, allFaqs] = await Promise.all([getProjects(), getFaqs()]);
  const faqs = allFaqs.filter(({ service, showOnSite }) => showOnSite && service === "Phần mềm");

  return (
    <>
      <PageHeader title="Phần mềm theo cách bạn làm việc">
        <p>
          Website, phần mềm quản lý và chatbot cho cửa hàng, công ty nhỏ. Bạn tự sửa
          được nội dung sau khi bàn giao.
        </p>
        <div className="flex flex-wrap gap-3.5 pt-2">
          <ButtonLink href="#bao-gia">Nhận báo giá</ButtonLink>
          <OpenChatButton>Thử chatbot</OpenChatButton>
        </div>
      </PageHeader>

      {projects.length > 0 && (
        <section className="tone-alt section-y">
          <div className="wrap">
            <h2 className="title-2">Dự án đã làm</h2>
            <ProjectList projects={projects} />
          </div>
        </section>
      )}

      <section className="wrap section-y">
        <h2 className="title-2">Cách làm việc</h2>
        <Steps steps={STEPS} />
      </section>

      {faqs.length > 0 && (
        <section className="wrap pb-20">
          <h2 className="title-2">Câu hỏi thường gặp</h2>
          <FaqList faqs={faqs} />
        </section>
      )}

      <div className="border-t border-line">
        <ContactSection id="bao-gia" title="Nhận báo giá" service="phan-mem">
          <p>Mô tả ngắn việc bạn cần. Mình sẽ hỏi thêm rồi gửi báo giá kèm các giai đoạn.</p>
        </ContactSection>
      </div>
    </>
  );
}
