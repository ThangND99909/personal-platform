import { beforeEach, describe, expect, it, vi } from "vitest";

import { PHOTO_STEPS, SOFTWARE_STEPS } from "@/lib/how-it-works";
import * as content from "@/lib/strapi/content";
import { getSiteSetting } from "@/lib/strapi/site-setting";

import { getKnowledge } from "./knowledge";

vi.mock("@/lib/strapi/content");
vi.mock("@/lib/strapi/site-setting");

/** Only the fields that matter to a test; Strapi sends more. */
const returns = <T>(getter: () => Promise<T>, value: unknown) =>
  vi.mocked(getter).mockResolvedValue(value as Awaited<T>);

beforeEach(() => {
  returns(getSiteSetting, { brandName: "HDMI" });
  returns(content.getHomepage, null);
  for (const getter of [
    content.getPhotoCategories,
    content.getPhotoPackages,
    content.getCourses,
    content.getSoftwareServices,
    content.getProjects,
    content.getFaqs,
  ]) {
    returns<unknown>(getter, []);
  }
});

describe("getKnowledge", () => {
  it("says so when there is no information, so the assistant does not guess", async () => {
    const { text } = await getKnowledge();
    expect(text).toContain("## Gói chụp ảnh\nChưa có thông tin.");
    expect(text).toContain("## Khóa học AI\nChưa có thông tin.");
  });

  it("states prices exactly as entered, and never as zero when missing", async () => {
    returns(content.getPhotoPackages, [
      { name: "Cơ bản", price: 3500000, isStartingPrice: true, benefits: "50 ảnh\n1 album" },
      { name: "Theo yêu cầu", price: null },
    ]);
    const { text } = await getKnowledge();
    expect(text).toContain("- Cơ bản; giá: từ 3.500.000đ; gồm: 50 ảnh, 1 album");
    expect(text).toContain("- Theo yêu cầu; giá: liên hệ để báo giá");
  });

  it("uses only the FAQs that are switched on for the chatbot", async () => {
    returns(content.getFaqs, [
      { question: "Có in album không?", answer: "Có.", useInChatbot: true },
      { question: "Câu nội bộ?", answer: "Không dùng.", useInChatbot: false },
    ]);
    const { text } = await getKnowledge();
    expect(text).toContain("- Hỏi: Có in album không?\n  Đáp: Có.");
    expect(text).not.toContain("Câu nội bộ?");
  });

  it("knows how to sign up, book and ask for a quote, even with an empty CMS", async () => {
    const { text } = await getKnowledge();
    expect(text).toContain("/khoa-hoc-ai#dang-ky (tên, số điện thoại hoặc Zalo, khóa quan tâm, hình thức học)");
    expect(text).toContain("/lien-he?dich-vu=chup-anh (tên, số điện thoại hoặc Zalo, ngày chụp dự kiến, địa điểm)");
    expect(text).toContain("/phan-mem#bao-gia");
  });

  it("knows every step shown on the service pages", async () => {
    const { text } = await getKnowledge();
    for (const step of [...PHOTO_STEPS, ...SOFTWARE_STEPS]) expect(text).toContain(`${step.title}: ${step.text}`);
  });

  it("knows when the photos are stock photos, so it never claims them as the owner's work", async () => {
    returns(getSiteSetting, { brandName: "HDMI", photoNotice: "Ảnh minh họa từ Pexels." });
    expect((await getKnowledge()).text).toContain("- Về ảnh trên website: Ảnh minh họa từ Pexels.");
  });
});
