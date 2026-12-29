import type { Metadata } from "next";
import { Suspense } from "react";

import { OpenChatButton } from "@/components/chat/open-chat-button";
import { AlbumGrid } from "@/components/photo/album-grid";
import { AlbumGridFromUrl } from "@/components/photo/album-grid-from-url";
import { PackageList } from "@/components/photo/package-list";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/ui/faq-list";
import { PageHeader } from "@/components/ui/page-header";
import { Steps } from "@/components/ui/steps";
import { contactUrl } from "@/lib/services";
import { getAlbums, getFaqs, getPhotoCategories, getPhotoPackages } from "@/lib/strapi/content";

export const metadata: Metadata = {
  title: "Chụp ảnh cưới, kỷ yếu, gia đình",
  description: "Bộ ảnh đã chụp, bảng giá và câu hỏi thường gặp về chụp ảnh cưới, kỷ yếu, gia đình.",
  alternates: { canonical: "/chup-anh" },
};

const STEPS = [
  { title: "Trao đổi", text: "Ngày, địa điểm, phong cách bạn thích." },
  { title: "Giữ lịch", text: "Xác nhận gói và đặt cọc." },
  { title: "Chụp", text: "Có kế hoạch dự phòng nếu trời mưa." },
  { title: "Nhận ảnh", text: "Chọn ảnh trên mạng, nhận bản đã chỉnh." },
];

export default async function PhotographyPage() {
  const [albums, categories, packages, allFaqs] = await Promise.all([
    getAlbums(),
    getPhotoCategories(),
    getPhotoPackages(),
    getFaqs(),
  ]);
  const filters = categories.filter(({ slug }) =>
    albums.some(({ category }) => category?.slug === slug),
  );
  const faqs = allFaqs.filter(({ service, showOnSite }) => showOnSite && service === "Chụp ảnh");

  return (
    <>
      <PageHeader title="Bộ ảnh đã chụp">
        <p>Mỗi bộ là một buổi chụp thật. Chọn loại ảnh bạn quan tâm để xem nhanh hơn.</p>
      </PageHeader>

      <section aria-label="Danh sách bộ ảnh" className="wrap pb-16">
        {albums.length > 0 ? (
          <Suspense fallback={<AlbumGrid albums={albums} filters={filters} />}>
            <AlbumGridFromUrl albums={albums} filters={filters} />
          </Suspense>
        ) : (
          <p>Bộ ảnh đang được chọn. Bạn để lại số, mình gửi ảnh qua Zalo.</p>
        )}
      </section>

      {packages.length > 0 && (
        <section id="bang-gia" className="section-y border-t border-line">
          <div className="wrap">
            <h2 className="title-2">Bảng giá</h2>
            <PackageList packages={packages} />
          </div>
        </section>
      )}

      <section className="section-y border-t border-line">
        <div className="wrap">
          <h2 className="title-2">Từ lúc nhắn tin đến lúc nhận ảnh</h2>
          <Steps steps={STEPS} />
        </div>
      </section>

      <section className="wrap pb-20">
        {faqs.length > 0 && (
          <>
            <h2 className="title-2">Câu hỏi thường gặp</h2>
            <FaqList faqs={faqs} />
          </>
        )}
        <div className="mt-8 flex flex-wrap gap-3.5">
          <ButtonLink href={contactUrl("chup-anh")}>Đặt lịch chụp</ButtonLink>
          <OpenChatButton>Hỏi câu khác</OpenChatButton>
        </div>
      </section>
    </>
  );
}
