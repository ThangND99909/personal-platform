import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { formatPrice, toLines } from "@/lib/format";
import type { Course } from "@/lib/strapi/content";

export async function CourseDetails({ course }: { course: Course }) {
  const lang = await getLang();
  const { courses: t, priceOnRequest } = PAGES[lang];
  const { slug, name, audience, summary, outcome, sessions, fee } = course;
  const lessons = toLines(sessions);

  return (
    <article id={slug} className="grid gap-x-12 gap-y-5 border-b border-line py-9 md:grid-cols-2">
      <div className="space-y-4">
        <h3 className="title-3 text-2xl">{name}</h3>
        <p>{summary}</p>
        {outcome && <p>{outcome}</p>}
        <dl className="flex flex-wrap gap-x-12 gap-y-4">
          <div>
            <dt className="text-sm text-ink-soft">{t.audience}</dt>
            <dd>{audience}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-soft">{t.fee}</dt>
            <dd>{fee == null ? priceOnRequest : formatPrice(fee, lang)}</dd>
          </div>
        </dl>
      </div>
      {lessons.length > 0 && (
        <ol>
          {lessons.map((lesson, index) => (
            <li key={lesson} className="border-b border-line py-2.5 last:border-0">
              <span className="text-ink-soft">{t.lesson(index + 1)}</span> {lesson}
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
