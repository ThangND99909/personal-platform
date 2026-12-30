/** The three lines of business. Labels match the options in Strapi; visitors see UI[lang].services. */
export const SERVICES = [
  { id: "chup-anh", label: "Chụp ảnh" },
  { id: "khoa-hoc-ai", label: "Khóa học AI" },
  { id: "phan-mem", label: "Phần mềm" },
] as const;

export type ServiceId = (typeof SERVICES)[number]["id"];
export type Service = (typeof SERVICES)[number]["label"];

export const findService = (id: unknown) =>
  SERVICES.find((service) => service.id === id);

/** Link to the contact form with the service, and optionally the item, already filled in. */
export function contactUrl(service: ServiceId, about?: string) {
  const params = new URLSearchParams({ "dich-vu": service });
  if (about) params.set("ve", about);
  return `/lien-he?${params}`;
}
