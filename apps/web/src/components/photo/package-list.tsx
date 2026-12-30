import { ButtonLink } from "@/components/ui/button";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { formatPrice, toLines } from "@/lib/format";
import { contactUrl } from "@/lib/services";
import type { PhotoPackage } from "@/lib/strapi/content";

export async function PackageList({ packages }: { packages: PhotoPackage[] }) {
  const lang = await getLang();
  const { photography: t, priceOnRequest } = PAGES[lang];

  const priceOf = ({ price, isStartingPrice }: PhotoPackage) => {
    if (price == null) return priceOnRequest;
    return isStartingPrice ? t.from(formatPrice(price, lang)) : formatPrice(price, lang);
  };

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
          <p className="font-display text-3xl font-light text-head">{priceOf(item)}</p>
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
            {item.price == null ? t.askPrice : t.choosePackage}
          </ButtonLink>
        </li>
      ))}
    </ul>
  );
}
