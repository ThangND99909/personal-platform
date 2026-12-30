import { OpenChatButton } from "@/components/chat/open-chat-button";
import { BrowserFrame } from "@/components/software/browser-frame";
import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/ui/media-image";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import type { Project, SoftwareService } from "@/lib/strapi/content";

type Props = { services: SoftwareService[]; project?: Project };

export async function Software({ services, project }: Props) {
  const { home: t } = PAGES[await getLang()];

  return (
    <section id="phan-mem" className="tone-alt section-y border-t border-line">
      <div className="wrap grid items-center gap-[clamp(2rem,5vw,4rem)] md:grid-cols-[5fr_6fr]">
        <div>
          <h2 className="title-2">{t.softwareTitle}</h2>
          <ul className="mt-4 border-t border-line">
            {services.map(({ documentId, name, summary }) => (
              <li key={documentId} className="border-b border-line py-4">
                <h3 className="title-3">{name}</h3>
                <p className="text-ink-soft">{summary}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3.5">
            <ButtonLink href="/phan-mem">{t.seeProjects}</ButtonLink>
            <OpenChatButton>{t.tryChat}</OpenChatButton>
          </div>
        </div>
        {project && (
          <BrowserFrame>
            <MediaImage
              media={project.cover}
              alt={project.name}
              sizes="(min-width: 768px) 590px, 100vw"
              className="aspect-16/10 w-full object-cover"
            />
          </BrowserFrame>
        )}
      </div>
    </section>
  );
}
