import { SITE_URL } from "@/lib/site-url";
import type { Course } from "@/lib/strapi/content";

import { JsonLd } from "./json-ld";
import { ORGANIZATION_ID } from "./organization";

export function CoursesData({ courses }: { courses: Course[] }) {
  return courses.map(({ documentId, name, summary, fee, intakes }) => (
    <JsonLd
      key={documentId}
      data={{
        "@type": "Course",
        name,
        description: summary,
        url: `${SITE_URL}/khoa-hoc-ai`,
        inLanguage: "vi",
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
