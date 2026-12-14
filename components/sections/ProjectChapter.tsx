import type { Project } from '@/content/types';
import { Rich, TodoMark } from '@/components/ui/Rich';
import { CornerLabel } from '@/components/ui/CornerLabel';

interface ProjectChapterProps {
  project: Project;
  index: number;
}

function Block({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div className="border-rule border-t pt-5">
      <h3 className="label text-ink-muted">{heading}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="relative pl-5">
          <span aria-hidden="true" className="bg-ink absolute top-[0.7em] left-0 h-px w-2.5" />
          <Rich text={item} />
        </li>
      ))}
    </ul>
  );
}

/** Media pane. Phase 1 shows a framed placeholder; phase 2–3 overlays the 3D scene here. */
function MediaPane({ project, index }: ProjectChapterProps) {
  const { media } = project;
  const num = String(index + 1).padStart(2, '0');
  return (
    <figure className="relative">
      <div className="border-ink bg-paper-2/60 relative aspect-[16/10] w-full border">
        <span aria-hidden="true" className="label text-ink-muted absolute top-2 left-3">
          x:0 y:0
        </span>
        <span aria-hidden="true" className="label text-ink-muted absolute right-3 bottom-2">
          {num} / {project.shortName}
        </span>
        {media.kind === 'video' && media.src ? (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={media.src}
            poster={media.poster}
            muted
            loop
            playsInline
            autoPlay
            preload="none"
          />
        ) : media.kind === 'image' && media.src ? (
          // eslint-disable-next-line @next/next/no-img-element -- replaced by next/image once real assets exist (P4)
          <img className="absolute inset-0 h-full w-full object-cover" src={media.src} alt="" />
        ) : (
          <div className="absolute inset-0 grid place-items-center p-8 text-center">
            <span aria-hidden="true" className="label text-ink-muted">
              + media pending
            </span>
          </div>
        )}
      </div>
      <figcaption className="text-ink-muted mt-3 text-sm">
        <Rich text={media.alt} />
      </figcaption>
    </figure>
  );
}

export function ProjectChapter({ project, index }: ProjectChapterProps) {
  const headingId = `${project.id}-title`;
  return (
    <section id={project.id} aria-labelledby={headingId} className="section-y border-rule border-t">
      <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <p className="label text-signal-deep">{project.eyebrow}</p>
          <h2 id={headingId} className="text-h2 mt-4 font-serif">
            {project.title}
          </h2>
          <p className="text-h3 text-ink mt-5 font-serif">{project.oneLiner}</p>
          {(project.badge || project.team) && (
            <p className="mt-5 flex flex-wrap gap-2">
              {project.badge && (
                <span className="label border-ink border px-2 py-1">{project.badge}</span>
              )}
              {project.team && (
                <span className="label border-rule text-ink-muted border px-2 py-1">
                  {project.team}
                </span>
              )}
            </p>
          )}

          <div className="mt-10 space-y-8">
            <Block heading="Context">
              <p>
                <Rich text={project.context} />
              </p>
            </Block>
            <Block heading="My part">
              <List items={project.myRole} />
            </Block>
            <Block heading="Approach">
              <List items={project.approach} />
            </Block>
            <Block heading="Outcome">
              <List items={project.outcome} />
            </Block>
            <Block heading="Stack">
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((tag) => (
                  <li key={tag} className="label border-rule border px-2 py-1">
                    <Rich text={tag} />
                  </li>
                ))}
              </ul>
            </Block>
            <Block heading="Links">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {project.links.map((link) =>
                  link.href ? (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="label border-ink hover:border-signal-deep hover:text-signal-deep border-b pb-0.5"
                      >
                        {link.label} ↗
                      </a>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <TodoMark>[TODO {link.label} link]</TodoMark>
                    </li>
                  ),
                )}
              </ul>
            </Block>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-24">
            <CornerLabel className="mb-3 block">
              {`${String(index + 1).padStart(2, '0')} / ${project.shortName}`}
            </CornerLabel>
            <MediaPane project={project} index={index} />
          </div>
        </div>
      </div>
    </section>
  );
}
