import Link from "next/link";

import { SERVICES } from "@/lib/services";

const PAGE_NAMES: Record<string, string> = {
  ...Object.fromEntries(SERVICES.map(({ id, label }) => [id, label])),
  "lien-he": "Liên hệ",
  "chinh-sach-bao-mat": "Chính sách bảo mật",
};

/** Parts of a page worth naming in a link, by the id of their heading. */
const SECTION_NAMES: Record<string, string> = {
  "dang-ky": "Đăng ký học",
  "bao-gia": "Nhận báo giá",
  "bang-gia": "Bảng giá",
  lich: "Lịch khai giảng",
};

/** A path on this website, with the word "trang" or "mục" when the sentence already has it. */
const PATHS = new RegExp(
  `((?:(?:trang|mục)\\s+)?(?<![\\w/.:])/(?:${Object.keys(PAGE_NAMES).join("|")})(?![\\w-])(?:[/?][\\w=&%-]+)*(?:#[\\w-]+)?)`,
  "gi",
);

/** Shows an answer as plain text. Only paths on this website become links, never other addresses. */
export function AnswerText({ text }: { text: string }) {
  return text.split(PATHS).map((part, index) => {
    // split() puts every match at an odd position.
    if (index % 2 === 0) return part;
    const href = part.slice(part.indexOf("/"));
    const page = href.split(/[/?#]/)[1].toLowerCase();
    const sectionName = SECTION_NAMES[href.split("#")[1]];
    return (
      <Link key={index} href={href} className="font-medium underline">
        {sectionName ? `mục ${sectionName}` : `trang ${PAGE_NAMES[page]}`}
      </Link>
    );
  });
}
