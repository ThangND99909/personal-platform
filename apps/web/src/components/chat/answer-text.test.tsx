import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AnswerText } from "./answer-text";

const linksIn = (text: string) =>
  [...renderToStaticMarkup(<AnswerText text={text} />).matchAll(/href="([^"]+)"/g)].map(
    ([, href]) => href,
  );

describe("AnswerText", () => {
  it("turns pages of this website into links", () => {
    expect(linksIn("Xem trang /chup-anh?loai=ky-yeu hoặc /lien-he.")).toEqual([
      "/chup-anh?loai=ky-yeu",
      "/lien-he",
    ]);
  });

  it("links to a part of a page and names it", () => {
    const text = "Điền form tại /khoa-hoc-ai#dang-ky, xem trang /chup-anh#bang-gia.";
    expect(linksIn(text)).toEqual(["/khoa-hoc-ai#dang-ky", "/chup-anh#bang-gia"]);
    expect(renderToStaticMarkup(<AnswerText text={text} />).replace(/<[^>]+>/g, "")).toBe(
      "Điền form tại mục Đăng ký học, xem mục Bảng giá.",
    );
  });

  it.each([
    "https://example.com/chup-anh",
    "example.com/lien-he",
    "/admin",
    "javascript:alert(1)",
    "[bấm vào đây](https://example.com)",
  ])("never links to %s", (text) => {
    expect(linksIn(text)).toEqual([]);
  });

  it("shows HTML in an answer as text", () => {
    expect(renderToStaticMarkup(<AnswerText text="<img src=x>" />)).toBe("&lt;img src=x&gt;");
  });
});
