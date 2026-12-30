import { MediaImage } from "@/components/ui/media-image";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import type { Project } from "@/lib/strapi/content";

import { BrowserFrame } from "./browser-frame";

export async function ProjectList({ projects: [first, ...others] }: { projects: Project[] }) {
  const { software: t } = PAGES[await getLang()];

  return (
    <>
      <article className="mt-8 grid items-center gap-[clamp(2rem,5vw,4rem)] md:grid-cols-2">
        <BrowserFrame>
          <MediaImage
            media={first.cover}
            alt={first.name}
            sizes="(min-width: 768px) 530px, 100vw"
            className="aspect-16/10 w-full object-cover"
          />
        </BrowserFrame>
        <div className="space-y-4">
          <h3 className="title-3 text-2xl">{first.name}</h3>
          {[first.problem, first.solution, first.result].filter(Boolean).map((text) => (
            <p key={text}>{text}</p>
          ))}
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {[
              [t.projectType, first.service?.name],
              [t.projectDuration, first.duration],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-ink-soft">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          {first.url && <ProjectLink url={first.url}>{t.openProject(first.name)}</ProjectLink>}
        </div>
      </article>
      {others.length > 0 && (
        <ul className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((project) => (
            <li key={project.documentId}>
              <MediaImage
                media={project.cover}
                alt={project.name}
                sizes="(min-width: 1024px) 355px, (min-width: 640px) 50vw, 100vw"
                className="aspect-16/10 w-full object-cover"
              />
              <h3 className="title-3 mt-3">{project.name}</h3>
              {project.service && <p className="text-sm text-ink-soft">{project.service.name}</p>}
              <p className="mt-2">{project.result || project.solution || project.problem}</p>
              {project.url && (
                <ProjectLink url={project.url}>{t.openProject(project.name)}</ProjectLink>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ProjectLink({ url, children }: { url: string; children: string }) {
  return (
    <a href={url} rel="noopener" target="_blank" className="inline-block py-1 underline">
      {children}
    </a>
  );
}
