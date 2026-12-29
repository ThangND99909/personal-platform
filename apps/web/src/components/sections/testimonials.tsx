import type { Testimonial } from "@/lib/strapi/content";

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section className="wrap section-y">
      <h2 className="title-2">Khách nói gì</h2>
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
