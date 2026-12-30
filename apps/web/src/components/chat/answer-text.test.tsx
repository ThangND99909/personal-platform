import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LangProvider } from "@/i18n/client";
import type { Lang } from "@/i18n/config";

import { AnswerText } from "./answer-text";

const render = (text: string, lang: Lang = "vi") =>
  renderToStaticMarkup(
    <LangProvider lang={lang}>
      <AnswerText text={text} />
    </LangProvider>,
  );

const wordsIn = (html: string) => html.replace(/<[^>]+>/g, "");

const linksIn = (text: string, lang?: Lang) =>
  [...render(text, lang).matchAll(/href="([^"]+)"/g)].map(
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
    expect(wordsIn(render(text))).toBe(
      "Điền form tại mục Đăng ký học, xem mục Bảng giá.",
    );
  });

  it("keeps an English visitor on the English pages, without repeating words", () => {
    const text = "See the /chup-anh page, or sign up in the /en/khoa-hoc-ai#dang-ky section.";
    expect(linksIn(text, "en")).toEqual(["/en/chup-anh", "/en/khoa-hoc-ai#dang-ky"]);
    expect(wordsIn(render(text, "en"))).toBe(
      "See the Photography page, or sign up in the “Sign up” section.",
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
    expect(render("<img src=x>")).toBe("&lt;img src=x&gt;");
  });
});
