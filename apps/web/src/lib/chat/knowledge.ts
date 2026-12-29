import "server-only";

import { getContactLinks } from "@/lib/contact-links";
import { formatDate, formatPrice, toLines } from "@/lib/format";
import {
  getCourses,
  getFaqs,
  getPhotoCategories,
  getPhotoPackages,
  getProjects,
  getSoftwareServices,
} from "@/lib/strapi/content";
import { getSiteSetting } from "@/lib/strapi/site-setting";

const price = (amount: number | null | undefined) =>
  amount == null ? "liên hệ để báo giá" : formatPrice(amount);

/** One line per item: the filled-in facts, separated by semicolons. */
const item = (...facts: (string | null | undefined)[]) =>
  `- ${facts
    .filter((fact) => !!fact)
    .map((fact) => fact?.trim().replace(/\.$/, ""))
    .join("; ")}`;

const section = (title: string, lines: string[]) =>
  `## ${title}\n${lines.length > 0 ? lines.join("\n") : "Chưa có thông tin."}`;

/**
 * Everything the chatbot may state as fact, straight from Strapi. An empty list is spelled out,
 * so the model says it does not know instead of guessing.
 */
export async function getKnowledge() {
  const [setting, categories, packages, courses, services, projects, faqs] = await Promise.all([
    getSiteSetting(),
    getPhotoCategories(),
    getPhotoPackages(),
    getCourses(),
    getSoftwareServices(),
    getProjects(),
    getFaqs(),
  ]);

  const text = [
    section("Liên hệ", [
      ...getContactLinks(setting).map(({ kind, label }) => `- ${kind}: ${label}`),
      ...(setting.area ? [`- Khu vực nhận chụp: ${setting.area}`] : []),
      ...(setting.replyHours ? [`- Giờ trả lời: ${setting.replyHours}`] : []),
    ]),
    section(
      "Loại chụp ảnh",
      categories.map(({ name, slug, summary }) =>
        item(name, summary, `xem ảnh tại /chup-anh?loai=${slug}`),
      ),
    ),
    section(
      "Gói chụp ảnh",
      packages.map(({ name, category, price: amount, isStartingPrice, benefits }) =>
        item(
          `${name}${category ? ` (${category.name})` : ""}`,
          `giá: ${isStartingPrice ? "từ " : ""}${price(amount)}`,
          benefits && `gồm: ${toLines(benefits).join(", ")}`,
        ),
      ),
    ),
    section(
      "Khóa học AI",
      courses.map((course) => {
        const intakes = course.intakes.map(
          ({ startDate, schedule, format }) => `${formatDate(startDate)} (${schedule}, ${format})`,
        );
        return item(
          course.name,
          `dành cho: ${course.audience}`,
          course.summary,
          course.outcome && `học xong: ${course.outcome}`,
          course.sessions && `các buổi: ${toLines(course.sessions).join(", ")}`,
          `học phí: ${price(course.fee)}`,
          `khai giảng: ${intakes.length > 0 ? intakes.join(", ") : "chưa có lịch mới"}`,
        );
      }),
    ),
    section(
      "Dịch vụ phần mềm",
      services.map(({ name, summary }) => `- ${name}: ${summary}`),
    ),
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

  return { brandName: setting.brandName, text };
}
