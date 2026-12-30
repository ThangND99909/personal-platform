import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import type { Testimonial } from "@/lib/strapi/content";

export async function Testimonials({ items }: { items: Testimonial[] }) {
  const { home: t } = PAGES[await getLang()];

  return (
    <section className="wrap section-y">
      <h2 className="title-2">{t.testimonials}</h2>
      <ul className="mt-10 grid gap-8 md:grid-cols-3">
        {items.map(({ documentId, quote, customerName, customerDetail }) => (
          <li key={documentId}>
            <figure className="border-t-2 border-head pt-5">
              <blockquote>
                <p>{quote}</p>
              </blockquote>
              <figcaption className="mt-4 text-sm text-ink-soft">
                {[customerName, customerDetail].filter(Boolean).join(", ")}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
