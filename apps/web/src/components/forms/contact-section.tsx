import { getLang } from "@/i18n/server";
import type { ServiceId } from "@/lib/services";
import { getCourses, getSoftwareServices } from "@/lib/strapi/content";

import { LeadForm } from "./lead-form";

type Props = {
  id: string;
  title: string;
  service?: ServiceId;
  /** Text and buttons beside the form. */
  children: React.ReactNode;
};

export async function ContactSection({ id, title, service, children }: Props) {
  const lang = await getLang();
  const [courses, services] = await Promise.all([getCourses(lang), getSoftwareServices(lang)]);

  return (
    <section
      id={id}
      className="wrap section-y grid gap-[clamp(2rem,5vw,4rem)] md:grid-cols-[5fr_6fr]"
    >
      <div className="space-y-4">
        <h2 className="title-2">{title}</h2>
        {children}
      </div>
      <LeadForm
        service={service}
        courses={courses.map(({ name }) => name)}
        services={services.map(({ name }) => name)}
      />
    </section>
  );
}
