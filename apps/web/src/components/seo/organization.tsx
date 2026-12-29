import { SITE_URL } from "@/lib/site-url";
import type { SiteSetting } from "@/lib/strapi/site-setting";

import { JsonLd } from "./json-ld";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

export function OrganizationData({ setting }: { setting: SiteSetting }) {
  const { brandName, seoDescription, phone, email, area, facebookUrl, instagramUrl } = setting;
  return (
    <JsonLd
      data={{
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: brandName,
        description: seoDescription,
        url: SITE_URL,
        logo: `${SITE_URL}/apple-icon.png`,
        // JSON leaves out the ones that are not filled in.
        telephone: phone || undefined,
        email: email || undefined,
        areaServed: area || undefined,
        sameAs: [facebookUrl, instagramUrl].filter(Boolean),
      }}
    />
  );
}
