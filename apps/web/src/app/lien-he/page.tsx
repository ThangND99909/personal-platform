import type { Metadata } from "next";
import { Suspense } from "react";

import { LeadForm } from "@/components/forms/lead-form";
import { LeadFormFromUrl } from "@/components/forms/lead-form-from-url";
import { getContactLinks } from "@/lib/contact-links";
import { getCourses, getSoftwareServices } from "@/lib/strapi/content";
import { getSiteSetting } from "@/lib/strapi/site-setting";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: "Đặt lịch chụp ảnh, đăng ký khóa học AI hoặc nhận báo giá phần mềm.",
  alternates: { canonical: "/lien-he" },
};

export default async function ContactPage() {
  const [setting, courses, services] = await Promise.all([
    getSiteSetting(),
    getCourses(),
    getSoftwareServices(),
  ]);
  const options = {
    courses: courses.map(({ name }) => name),
    services: services.map(({ name }) => name),
  };
  const links = getContactLinks(setting);

  return (
    <div className="wrap grid gap-[clamp(2rem,5vw,4rem)] pt-10 pb-20 md:grid-cols-[5fr_6fr]">
      <div className="space-y-4">
        <h1 className="title-1">Đặt lịch, đăng ký học hoặc nhận báo giá</h1>
        <p>
          Chọn dịch vụ rồi để lại số điện thoại. Mình sẽ liên hệ lại
          {setting.replyHours ? ` trong khung giờ: ${setting.replyHours}.` : " sớm nhất có thể."}
        </p>
        <dl className="space-y-4">
          {links.map(({ kind, href, label }) => (
            <div key={href}>
              <dt className="text-ink-soft">{kind}</dt>
              <dd>
                <a href={href} className="inline-block py-1 underline">
                  {label}
                </a>
              </dd>
            </div>
          ))}
          {setting.area && (
            <div>
              <dt className="text-ink-soft">Khu vực nhận chụp</dt>
              <dd>{setting.area}</dd>
            </div>
          )}
        </dl>
      </div>
      <Suspense fallback={<LeadForm {...options} />}>
        <LeadFormFromUrl {...options} />
      </Suspense>
    </div>
  );
}
