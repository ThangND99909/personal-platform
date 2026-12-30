import "server-only";

import type { Lang } from "@/i18n/config";
import { PAGES } from "@/i18n/pages";
import { UI } from "@/i18n/ui";
import { getContactLinks } from "@/lib/contact-links";
import { formatDate, formatPrice, toLines } from "@/lib/format";
import { DETAIL_FIELDS } from "@/lib/lead";
import { contactUrl, type ServiceId } from "@/lib/services";
import {
  getCourses,
  getFaqs,
  getHomepage,
  getPhotoCategories,
  getPhotoPackages,
  getProjects,
  getSoftwareServices,
} from "@/lib/strapi/content";
import { getSiteSetting } from "@/lib/strapi/site-setting";

const price = (amount: number | null | undefined, lang: Lang) =>
  amount == null ? "liên hệ để báo giá" : formatPrice(amount, lang);

/** One line per item: the filled-in facts, separated by semicolons. */
const item = (...facts: (string | null | undefined)[]) =>
  `- ${facts
    .filter((fact) => !!fact)
    .map((fact) => fact?.trim().replace(/\.$/, ""))
    .join("; ")}`;

const section = (title: string, lines: string[]) =>
  `## ${title}\n${lines.length > 0 ? lines.join("\n") : "Chưa có thông tin."}`;

const steps = (list: { title: string; text: string }[]) =>
  list.map(({ title, text }, index) => `- Bước ${index + 1}, ${title}: ${text}`);

/** What the contact form asks for, so the assistant can tell visitors what to have ready. */
function formFields(service: ServiceId, lang: Lang) {
  const { name, phone, details } = UI[lang].form;
  return [name, phone, ...DETAIL_FIELDS[service].map((field) => details[field.name].label)].join(", ");
}

/**
 * Everything the chatbot may state as fact: the content in Strapi and what visitors can do on the
 * website. An empty list is spelled out, so the model says it does not know instead of guessing.
 * The content is in the visitor's language, so names match the page; the headings stay Vietnamese
 * like the prompt.
 */
export async function getKnowledge(lang: Lang) {
  const [setting, home, categories, packages, courses, services, projects, faqs] = await Promise.all([
    getSiteSetting(lang),
    getHomepage(lang),
    getPhotoCategories(lang),
    getPhotoPackages(lang),
    getCourses(lang),
    getSoftwareServices(lang),
    getProjects(lang),
    getFaqs(lang),
  ]);

  const { brandName } = setting;
  const { photoSteps, softwareSteps, coursePromise, softwarePromise } = PAGES[lang];
  const text = [
    section(
      `Về ${brandName}`,
      (home?.stories ?? []).map(({ heading, body }) => item(heading, body.replace(/\s+/g, " "))),
    ),
    section("Cách đăng ký, đặt lịch, nhận báo giá", [
      `- Đăng ký khóa học AI: điền form tại /khoa-hoc-ai#dang-ky (${formFields("khoa-hoc-ai", lang)}). ${brandName} gọi lại để xác nhận lớp và học phí. Khóa chưa có lịch cũng đăng ký ở đây để được báo khi mở lớp.`,
      `- Đặt lịch chụp ảnh: điền form tại ${contactUrl("chup-anh")} (${formFields("chup-anh", lang)}). ${brandName} liên hệ lại để chốt ngày và gói.${packages.length > 0 ? " Muốn chọn sẵn một gói thì bấm nút trong gói đó tại /chup-anh#bang-gia." : ""}`,
      `- Nhận báo giá phần mềm, website, chatbot: điền form tại /phan-mem#bao-gia (${formFields("phan-mem", lang)}). ${brandName} hỏi thêm rồi gửi báo giá kèm các giai đoạn.`,
      `- Cách nhanh nhất cho cả ba việc: bấm nút "Để lại số điện thoại" ngay cuối khung chat này.`,
      `- Sau khi gửi form: ${brandName} liên hệ lại qua số khách để lại${setting.replyHours ? ` trong khung giờ ${setting.replyHours}` : ", sớm nhất có thể"}. Gửi form chưa phải là giữ chỗ hay thanh toán. Website không thu tiền; cách thanh toán do ${brandName} trao đổi khi liên hệ lại.`,
      `- Thông tin khách để lại trong form: chỉ người phụ trách của ${brandName} xem được, dùng để liên hệ lại, tư vấn, báo giá; không bán, không chia sẻ để quảng cáo. Khách có thể yêu cầu xem, sửa hoặc xóa. Chi tiết tại /chinh-sach-bao-mat.`,
    ]),
    section("Liên hệ", [
      ...getContactLinks(setting).map(({ name, label }) => `- ${name ?? "Điện thoại"}: ${label}`),
      ...(setting.area ? [`- Khu vực nhận chụp: ${setting.area}`] : []),
      ...(setting.replyHours ? [`- Giờ trả lời: ${setting.replyHours}`] : []),
    ]),
    section("Loại chụp ảnh", [
      ...categories.map(({ name, slug, summary, intro }) =>
        item(name, summary, intro, `xem ảnh tại /chup-anh?loai=${slug}`),
      ),
      ...(setting.photoNotice ? [`- Về ảnh trên website: ${setting.photoNotice}`] : []),
    ]),
    section(
      "Gói chụp ảnh",
      packages.map(({ name, category, price: amount, isStartingPrice, benefits }) =>
        item(
          `${name}${category ? ` (${category.name})` : ""}`,
          `giá: ${isStartingPrice ? "từ " : ""}${price(amount, lang)}`,
          benefits && `gồm: ${toLines(benefits).join(", ")}`,
        ),
      ),
    ),
    section("Quy trình chụp ảnh", steps(photoSteps)),
    section(
      "Khóa học AI",
      [
        ...courses.map((course) => {
          const intakes = course.intakes.map(
            ({ startDate, schedule, format }) => `${formatDate(startDate, lang)} (${schedule}, ${UI[lang].courseFormats[format]})`,
          );
          return item(
            course.name,
            `dành cho: ${course.audience}`,
            course.summary,
            course.outcome && `học xong: ${course.outcome}`,
            course.sessions && `các buổi: ${toLines(course.sessions).join(", ")}`,
            `học phí: ${price(course.fee, lang)}`,
            `khai giảng: ${intakes.length > 0 ? intakes.join(", ") : "chưa có lịch mới"}`,
          );
        }),
        ...(courses.length > 0 ? [`- ${coursePromise}`] : []),
      ],
    ),
    section(
      "Dịch vụ phần mềm",
      services.map(({ name, summary }) => `- ${name}: ${summary}`),
    ),
    section("Quy trình làm phần mềm", [...steps(softwareSteps), `- ${softwarePromise}`]),
    section(
      "Dự án phần mềm đã làm",
      projects.map(({ name, service, result }) => item(name, service?.name, result)),
    ),
    section(
      "Câu hỏi thường gặp",
      faqs
        .filter(({ useInChatbot }) => useInChatbot)
        .map(({ question, answer }) => `- Hỏi: ${question}\n  Đáp: ${answer}`),
    ),
  ].join("\n\n");

  return { brandName, text };
}
