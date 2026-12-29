import Link from "next/link";

import { SERVICES } from "@/lib/services";

const PAGE_NAMES: Record<string, string> = {
  ...Object.fromEntries(SERVICES.map(({ id, label }) => [id, label])),
  "lien-he": "Liên hệ",
};

/** A path on this website, with the word "trang" when the sentence already has it. */
const PATHS = new RegExp(
  `((?:trang\\s+)?(?<![\\w/.:])/(?:${Object.keys(PAGE_NAMES).join("|")})(?![\\w-])(?:[/?][\\w=&%-]+)*)`,
  "gi",
);

/** Shows an answer as plain text. Only paths on this website become links, never other addresses. */
export function AnswerText({ text }: { text: string }) {
  return text.split(PATHS).map((part, index) => {
    // split() puts every match at an odd position.
    if (index % 2 === 0) return part;
    const href = part.slice(part.indexOf("/"));
    const page = href.split(/[/?]/)[1].toLowerCase();
    return (
      <Link key={index} href={href} className="font-medium underline">
        trang {PAGE_NAMES[page]}
      </Link>
    );
  });
}
