import type { SiteSetting } from "./strapi/site-setting";

/** Keeps digits and a leading plus sign, as links need them: "0900 000 000" becomes "0900000000". */
const digits = (text: string) => text.replace(/[^\d+]/g, "");

export type ContactLink = {
  kind: "phone" | "zalo" | "email" | "facebook" | "instagram";
  /** Name of the service, or null for the phone, whose name depends on the language. */
  name: string | null;
  href: string;
  label: string;
};

/** Every way to reach the owner that is filled in, in order of preference. */
export function getContactLinks(setting: SiteSetting) {
  const { phone, zalo, email, facebookUrl, instagramUrl } = setting;
  const links: (ContactLink | "" | null | undefined)[] = [
    phone && { kind: "phone", name: null, href: `tel:${digits(phone)}`, label: phone },
    zalo && {
      kind: "zalo",
      name: "Zalo",
      href: `https://zalo.me/${digits(zalo).replace("+", "")}`,
      label: `Zalo ${zalo}`,
    },
    email && { kind: "email", name: "Email", href: `mailto:${email}`, label: email },
    facebookUrl && { kind: "facebook", name: "Facebook", href: facebookUrl, label: "Facebook" },
    instagramUrl && { kind: "instagram", name: "Instagram", href: instagramUrl, label: "Instagram" },
  ];
  return links.filter((link) => !!link);
}
