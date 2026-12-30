import { ButtonLink } from "@/components/ui/button";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { UI } from "@/i18n/ui";
import { formatDate, formatPrice } from "@/lib/format";
import type { Course } from "@/lib/strapi/content";

const CELL = "border-b border-line py-3.5 pr-4";

export async function IntakeTable({ courses }: { courses: Course[] }) {
  const lang = await getLang();
  const { courses: t, priceOnRequest } = PAGES[lang];
  const rows = courses
    .flatMap((course) => course.intakes.map((intake) => ({ course, intake })))
    .sort((a, b) => a.intake.startDate.localeCompare(b.intake.startDate));

  if (rows.length === 0) {
    return (
      <div className="mt-6 space-y-4">
        <p>{t.noDates}</p>
        <ButtonLink href="#dang-ky">{t.tellMe}</ButtonLink>
      </div>
    );
  }

  return (
    // Focusable so the table can be scrolled with the keyboard on a small screen.
    <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label={t.dates}>
      <table className="w-full min-w-[620px] border-collapse text-left">
        <thead>
          <tr>
            {t.tableHeadings.map((heading) => (
              <th key={heading} scope="col" className={`${CELL} font-semibold`}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ course, intake }) => (
            <tr key={intake.id}>
              <td className={CELL}>
                <a href={`#${course.slug}`} className="inline-block py-1 underline">
                  {course.name}
                </a>
              </td>
              <td className={CELL}>{formatDate(intake.startDate, lang)}</td>
              <td className={CELL}>{intake.schedule}</td>
              <td className={CELL}>{UI[lang].courseFormats[intake.format]}</td>
              <td className={CELL}>{course.fee == null ? priceOnRequest : formatPrice(course.fee, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ButtonLink href="#dang-ky" className="mt-8">
        {t.signUp}
      </ButtonLink>
    </div>
  );
}
