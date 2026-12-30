import { describe, expect, it } from "vitest";

import { inLanguage } from "./in-language";

const album = {
  name: "Ảnh cưới Lan",
  nameEn: "Lan's wedding",
  story: "Một ngày nắng.",
  storyEn: "",
  price: 3_000_000,
  category: { name: "Cưới", nameEn: "Wedding", slug: "cuoi" },
  cover: { url: "/uploads/a.jpg", alternativeText: "Cô dâu" },
  slides: [{ title: "Xin chào", titleEn: "Hello" }, { title: "Chưa dịch", titleEn: null }],
};

describe("inLanguage", () => {
  it("uses the English text where there is one, also inside lists and relations", () => {
    expect(inLanguage(album, "en")).toEqual({
      name: "Lan's wedding",
      story: "Một ngày nắng.",
      price: 3_000_000,
      category: { name: "Wedding", slug: "cuoi" },
      cover: { url: "/uploads/a.jpg", alternativeText: null },
      slides: [{ title: "Hello" }, { title: "Chưa dịch" }],
    });
  });

  it("keeps the Vietnamese and drops the English, so pages do not download it", () => {
    expect(inLanguage(album, "vi")).toEqual({
      name: "Ảnh cưới Lan",
      story: "Một ngày nắng.",
      price: 3_000_000,
      category: { name: "Cưới", slug: "cuoi" },
      cover: { url: "/uploads/a.jpg", alternativeText: "Cô dâu" },
      slides: [{ title: "Xin chào" }, { title: "Chưa dịch" }],
    });
  });

  it("clears a text in both languages once the Vietnamese is empty", () => {
    const setting = { photoNotice: "", photoNoticeEn: "These are drawings.", area: null, areaEn: "Da Nang" };
    expect(inLanguage(setting, "en")).toEqual({ photoNotice: "", area: null });
  });

  it("passes on missing content", () => {
    expect([inLanguage(null, "en"), inLanguage([], "en")]).toEqual([null, []]);
  });
});
