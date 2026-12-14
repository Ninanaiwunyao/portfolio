import { profile } from '@/content/profile';
import { EmailButton } from '@/components/ui/EmailButton';
import { CopyEmail } from '@/components/ui/CopyEmail';
import { CornerLabel } from '@/components/ui/CornerLabel';
import { TrackedLink } from '@/components/ui/TrackedLink';

export function Contact() {
  const linkClass =
    'label border-b border-ink pb-0.5 transition-colors hover:border-signal-deep hover:text-signal-deep';

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-y border-rule border-t"
    >
      <div className="container-page">
        <CornerLabel>06 / Contact</CornerLabel>
        <h2 id="contact-title" className="text-h2 mt-4 max-w-[18ch] font-serif">
          {profile.contactHeadline}
        </h2>
        <p className="text-ink-muted mt-6 max-w-[52ch]">{profile.contactBody}</p>

        <div className="mt-12">
          <EmailButton email={profile.email} variant="large" label="Email me" location="contact" />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="font-mono text-[0.95rem] select-all">{profile.email}</span>
          <CopyEmail email={profile.email} />
        </div>

        <ul className="border-rule mt-14 flex flex-wrap gap-x-8 gap-y-4 border-t pt-8">
          <li>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              LinkedIn ↗
            </a>
          </li>
          <li>
            <TrackedLink href={profile.github} event="github_click" external className={linkClass}>
              GitHub ↗
            </TrackedLink>
          </li>
          <li>
            <TrackedLink href={profile.cvPath} event="cv_download" download className={linkClass}>
              Download CV (PDF)
            </TrackedLink>
          </li>
        </ul>
      </div>

      <footer className="container-page border-rule mt-24 flex flex-wrap justify-between gap-4 border-t pt-6">
        <p className="label text-ink-muted">© 2026 {profile.name}</p>
        <p className="label text-ink-muted">Built with Next.js · TypeScript</p>
      </footer>
    </section>
  );
}
