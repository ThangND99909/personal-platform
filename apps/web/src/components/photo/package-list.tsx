import { ButtonLink } from "@/components/ui/button";
import { formatPrice, toLines } from "@/lib/format";
import { contactUrl } from "@/lib/services";
import type { PhotoPackage } from "@/lib/strapi/content";

export function PackageList({ packages }: { packages: PhotoPackage[] }) {
  return (
    <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {packages.map((item) => (
        <li
          key={item.documentId}
          className="flex flex-col gap-4 rounded-xl border-[1.5px] border-line p-6"
        >
          <div>
            <h3 className="title-3">{item.name}</h3>
            {item.category && <p className="text-sm text-ink-soft">{item.category.name}</p>}
          </div>
          <p className="font-display text-3xl font-light text-head">
            {item.price == null
              ? "Liên hệ"
              : `${item.isStartingPrice ? "Từ " : ""}${formatPrice(item.price)}`}
          </p>
          <ul>
            {toLines(item.benefits).map((benefit) => (
              <li key={benefit} className="border-b border-line py-2">
                {benefit}
              </li>
            ))}
          </ul>
          <ButtonLink
            href={contactUrl("chup-anh", item.name)}
            variant={item.highlighted ? "solid" : "outline"}
            className="mt-auto"
          >
            {item.price == null ? "Nhận báo giá" : "Chọn gói này"}
          </ButtonLink>
        </li>
      ))}
    </ul>
  );
}
