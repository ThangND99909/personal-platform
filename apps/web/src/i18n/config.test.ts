import { describe, expect, it } from "vitest";

import { localPath, toLang, withoutLang } from "./config";

describe("localPath", () => {
  it("leaves Vietnamese addresses alone", () => {
    expect(localPath("vi", "/chup-anh?loai=cuoi")).toBe("/chup-anh?loai=cuoi");
  });

  it.each([
    ["/", "/en"],
    ["/#gioi-thieu", "/en#gioi-thieu"],
    ["/?a=1", "/en?a=1"],
    ["/chup-anh?loai=cuoi", "/en/chup-anh?loai=cuoi"],
    ["/khoa-hoc-ai#lich", "/en/khoa-hoc-ai#lich"],
  ])("puts %s under /en", (href, expected) => {
    expect(localPath("en", href)).toBe(expected);
  });

  it.each(["#lich", "https://example.com/a", "tel:0901234567", "mailto:a@example.com"])(
    "does not touch %s",
    (href) => expect(localPath("en", href)).toBe(href),
  );
});

describe("withoutLang", () => {
  it.each([
    ["/", "/"],
    ["/en", "/"],
    ["/vi", "/"],
    ["/en/lien-he", "/lien-he"],
    ["/lien-he", "/lien-he"],
    // Only a whole part of the address is a language.
    ["/english", "/english"],
  ])("turns %s into %s", (pathname, expected) => {
    expect(withoutLang(pathname)).toBe(expected);
  });
});

it("falls back to Vietnamese for anything unknown", () => {
  expect([toLang("en"), toLang("fr"), toLang(null)]).toEqual(["en", "vi", "vi"]);
});
