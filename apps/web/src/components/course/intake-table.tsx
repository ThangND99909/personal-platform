import { ButtonLink } from "@/components/ui/button";
import { formatDate, formatPrice } from "@/lib/format";
import type { Course } from "@/lib/strapi/content";

const CELL = "border-b border-line py-3.5 pr-4";

export function IntakeTable({ courses }: { courses: Course[] }) {
  const rows = courses
    .flatMap((course) => course.intakes.map((intake) => ({ course, intake })))
    .sort((a, b) => a.intake.startDate.localeCompare(b.intake.startDate));

  if (rows.length === 0) {
    return (
      <div className="mt-6 space-y-4">
        <p>Chưa có lịch mới. Để lại số điện thoại, mình báo bạn khi mở lớp.</p>
        <ButtonLink href="#dang-ky">Báo cho tôi khi có lớp</ButtonLink>
      </div>
    );
  }

  return (
    // Focusable so the table can be scrolled with the keyboard on a small screen.
    <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Lịch khai giảng">
      <table className="w-full min-w-[620px] border-collapse text-left">
        <thead>
          <tr>
            {["Khóa", "Khai giảng", "Buổi học", "Hình thức", "Học phí"].map((heading) => (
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
              <td className={CELL}>{formatDate(intake.startDate)}</td>
              <td className={CELL}>{intake.schedule}</td>
              <td className={CELL}>{intake.format}</td>
              <td className={CELL}>{course.fee == null ? "Liên hệ" : formatPrice(course.fee)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ButtonLink href="#dang-ky" className="mt-8">
        Đăng ký học
      </ButtonLink>
    </div>
  );
}
