import { localPath, type Lang } from "@/i18n/config";
import { SITE_URL } from "@/lib/site-url";
import type { Course } from "@/lib/strapi/content";

import { JsonLd } from "./json-ld";
import { ORGANIZATION_ID } from "./organization";

export function CoursesData({ lang, courses }: { lang: Lang; courses: Course[] }) {
  return courses.map(({ documentId, name, summary, fee, intakes }) => (
    <JsonLd
      key={documentId}
      data={{
        "@type": "Course",
        name,
        description: summary,
        url: SITE_URL + localPath(lang, "/khoa-hoc-ai"),
        inLanguage: lang,
        provider: { "@id": ORGANIZATION_ID },
        offers:
          fee == null
            ? undefined
            : { "@type": "Offer", category: "Paid", price: fee, priceCurrency: "VND" },
        hasCourseInstance: intakes.map(({ startDate, format }) => ({
          "@type": "CourseInstance",
          startDate,
          courseMode: format === "Trực tuyến" ? "Online" : "Onsite",
        })),
      }}
    />
  ));
}
