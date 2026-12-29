import { beforeEach, describe, expect, it, vi } from "vitest";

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
});
