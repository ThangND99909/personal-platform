import type { Ui } from "@/i18n/vi/ui";
import { SERVICES } from "@/lib/services";

export const getServiceLinks = (t: Ui) =>
  SERVICES.map(({ id }) => ({ href: `/${id}`, label: t.services[id] }));

export const getInfoLinks = ({ nav }: Ui) => [
  { href: "/#gioi-thieu", label: nav.about },
  { href: "/lien-he", label: nav.contact },
];
