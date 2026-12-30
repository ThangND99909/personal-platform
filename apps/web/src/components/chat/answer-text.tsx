import { SiteLink } from "@/components/ui/site-link";
import { useUi } from "@/i18n/client";
import { withoutLang } from "@/i18n/config";
import { UI } from "@/i18n/ui";

/** A path on this website, with the words around it that the name of the link repeats. */
const PATHS = new RegExp(
  `((?:(?<!\\p{L})(?:trang|mục|the)\\s+)?(?<![\\w/.:])(?:/en)?/(?:${Object.keys(UI.vi.chat.pages).join("|")})(?![\\w-])(?:[/?][\\w=&%-]+)*(?:#[\\w-]+)?(?:\\s+(?:page|section)\\b)?)`,
  "giu",
);

/** Shows an answer as plain text. Only paths on this website become links, never other addresses. */
export function AnswerText({ text }: { text: string }) {
  const { chat: t } = useUi();

  return text.split(PATHS).map((part, index) => {
    // split() puts every match at an odd position.
    if (index % 2 === 0) return part;
    const href = withoutLang(/\/\S+/.exec(part)![0]);
    const page = href.split(/[/?#]/)[1].toLowerCase();
    const section = t.sections[href.split("#")[1]];
    return (
      <SiteLink key={index} href={href} className="font-medium underline">
        {section ? t.sectionLink(section) : t.pageLink(t.pages[page])}
      </SiteLink>
    );
  });
}
