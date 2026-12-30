import { ButtonLink } from "@/components/ui/button";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import type { Course } from "@/lib/strapi/content";

type Props = { intro?: string | null; courses: Course[] };

export async function CourseRows({ intro, courses }: Props) {
  const lang = await getLang();
  const { home, courses: t } = PAGES[lang];

  return (
    <section id="khoa-hoc-ai" className="tone-alt section-y">
      <div className="wrap">
        <h2 className="title-2">{home.coursesTitle}</h2>
        {intro && <p className="mt-4 max-w-[62ch]">{intro}</p>}
        <ul className="mt-10 border-t border-line">
          {courses.map(({ documentId, slug, name, summary, audience, intakes }) => (
            <li
              key={documentId}
              className="grid items-center gap-x-8 gap-y-4 border-b border-line py-6 sm:grid-cols-2 lg:grid-cols-[2.4fr_1.3fr_1fr_auto]"
            >
              <div className="sm:col-span-2 lg:col-span-1">
                <h3 className="title-3">{name}</h3>
                <p className="text-ink-soft">{summary}</p>
              </div>
              <dl>
                <dt className="text-sm text-ink-soft">{t.audience}</dt>
                <dd>{audience}</dd>
              </dl>
              <dl>
                <dt className="text-sm text-ink-soft">{t.starts}</dt>
                <dd>{intakes[0] ? formatDate(intakes[0].startDate, lang) : t.noDateYet}</dd>
              </dl>
              <ButtonLink href={`/khoa-hoc-ai#${slug}`} className="justify-self-start">
                {home.seeCourse}
                <span className="sr-only"> {name}</span>
              </ButtonLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
