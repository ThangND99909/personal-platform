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
