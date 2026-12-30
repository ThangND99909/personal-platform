import type { Metadata } from "next";

import { PageHeader } from "@/components/ui/page-header";
import { getContactLinks } from "@/lib/contact-links";
import { getSiteSetting } from "@/lib/strapi/site-setting";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: "Website thu thập thông tin gì, dùng để làm gì và cách yêu cầu xem, sửa hoặc xóa.",
  alternates: { canonical: "/chinh-sach-bao-mat" },
};

/** Describes what the code really does. Update it, and the date, when that changes. */
export default async function PrivacyPage() {
  const setting = await getSiteSetting();
  const contacts = getContactLinks(setting);

  return (
    <>
      <PageHeader title="Chính sách bảo mật">
        <p>
          Trang này nói rõ {setting.brandName} nhận thông tin gì từ bạn trên website, dùng để làm gì
          và giữ ở đâu. Cập nhật ngày 29/12/2026.
        </p>
      </PageHeader>
      <div className="wrap space-y-10 pb-28">
        <Section title="Khi bạn gửi yêu cầu liên hệ">
          <p>
            Website nhận tên, số điện thoại, dịch vụ bạn chọn, phần chi tiết và lời nhắn bạn tự điền,
            trang bạn đang xem và thời điểm bạn đồng ý.
          </p>
          <p>
            Thông tin này chỉ dùng để liên hệ lại, tư vấn, báo giá và làm dịch vụ cho bạn. Nó được
            lưu trên máy chủ của website, chỉ người phụ trách của {setting.brandName} xem được, và
            có thể được chuyển tới điện thoại của người phụ trách qua ứng dụng Telegram để trả lời
            nhanh. {setting.brandName} không bán và không chia sẻ cho bên khác để quảng cáo.
          </p>
        </Section>
        <Section title="Khi bạn hỏi trong khung chat">
          <p>
            Câu trả lời do AI của công ty OpenAI (Hoa Kỳ) viết. Để trả lời, website gửi các tin nhắn
            trong cuộc trò chuyện cho OpenAI. Website tự ẩn những chỗ nhận ra là số điện thoại hoặc
            email trước khi gửi, nhưng có thể sót, nên bạn đừng viết thông tin riêng vào câu hỏi.
          </p>
          <p>
            Website không lưu nội dung trò chuyện và yêu cầu OpenAI không giữ lại cuộc trò chuyện.
            OpenAI vẫn có thể lưu nhật ký tối đa 30 ngày để phát hiện việc lạm dụng, hoặc lâu hơn nếu
            pháp luật yêu cầu, và cho biết không dùng dữ liệu này để huấn luyện AI, xem{" "}
            <a
              href="https://developers.openai.com/api/docs/guides/your-data"
              className="underline"
            >
              cách OpenAI giữ dữ liệu
            </a>
            . Khi bạn bấm &quot;Để lại số điện thoại&quot; trong khung chat, thông tin đi thẳng tới{" "}
            {setting.brandName}, không qua AI.
          </p>
        </Section>
        <Section title="Cookie và địa chỉ mạng">
          <p>
            Website không dùng cookie quảng cáo hay công cụ theo dõi. Địa chỉ IP chỉ được giữ tạm
            trong bộ nhớ để chặn việc gửi quá nhiều lần.
          </p>
        </Section>
        <Section title="Ảnh và nhận xét của khách">
          <p>
            Ảnh và nhận xét chỉ được đăng khi người trong ảnh hoặc người viết đã đồng ý. Bạn đổi ý
            lúc nào thì báo lúc đó, ảnh hoặc nhận xét sẽ được gỡ khỏi website.
          </p>
        </Section>
        <Section title="Quyền của bạn">
          <p>
            Bạn có thể yêu cầu xem, sửa hoặc xóa thông tin của mình, hoặc rút lại sự đồng ý, bằng
            cách liên hệ với {setting.brandName}
            {contacts.length > 0 ? ":" : "."}
          </p>
          <ul>
            {contacts.map(({ kind, href, label }) => (
              <li key={kind}>
                <a href={href} className="inline-block py-1.5 underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="max-w-[68ch] space-y-3">
      <h2 className="title-3">{title}</h2>
      {children}
    </section>
  );
}
