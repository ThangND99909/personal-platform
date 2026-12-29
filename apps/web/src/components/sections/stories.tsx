import { MediaImage } from "@/components/ui/media-image";
import type { Story } from "@/lib/strapi/content";

type Props = { greeting?: string | null; stories: Story[] };

export function Stories({ greeting, stories }: Props) {
  return (
    <section id="gioi-thieu" className="wrap section-y">
      <h2 className="title-2 mb-10 text-center">{greeting || "Xin chào!"}</h2>
      <div className="space-y-[clamp(3rem,6vw,5rem)]">
        {stories.map(({ id, heading, body, image }) => (
          <article
            key={id}
            className="grid items-center gap-6 md:grid-cols-[5fr_6fr] md:gap-[clamp(1.5rem,4vw,3.5rem)]"
          >
            <MediaImage
              media={image}
              alt={heading}
              sizes="(min-width: 768px) 510px, 100vw"
              className="arch aspect-4/5 w-full max-w-[420px] object-cover md:max-w-none"
            />
            <div>
              {/* The ribbon overlaps the photo: sideways on desktop, upwards on a phone. */}
              <h3 className="relative z-10 -mt-14 mb-5 ml-4 inline-block bg-accent px-4 pt-2 pb-1 font-display text-[clamp(1.6rem,3.2vw,2.5rem)] leading-tight font-light text-on-accent md:mt-0 md:ml-[clamp(-9rem,-11vw,-4rem)]">
                {heading}
              </h3>
              <p className="max-w-[62ch] whitespace-pre-line">{body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
