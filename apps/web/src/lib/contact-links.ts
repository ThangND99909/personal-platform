import { toPhoneNumber } from "./format";
import type { SiteSetting } from "./strapi/site-setting";

/** Every way to reach the owner that is filled in, in order of preference. */
export function getContactLinks(setting: SiteSetting) {
  const { phone, zalo, email, facebookUrl, instagramUrl } = setting;
  return [
    phone && { kind: "Điện thoại", href: `tel:${toPhoneNumber(phone)}`, label: phone },
    zalo && {
      kind: "Zalo",
      href: `https://zalo.me/${toPhoneNumber(zalo).replace("+", "")}`,
      label: `Zalo ${zalo}`,
    },
    email && { kind: "Email", href: `mailto:${email}`, label: email },
    facebookUrl && { kind: "Facebook", href: facebookUrl, label: "Facebook" },
    instagramUrl && { kind: "Instagram", href: instagramUrl, label: "Instagram" },
  ].filter((link) => !!link);
}
