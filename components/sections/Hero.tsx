import { profile } from '@/content/profile';
import { EmailButton } from '@/components/ui/EmailButton';
import { CornerLabel } from '@/components/ui/CornerLabel';
import { HeroVisual } from '@/components/scene/HeroVisual';

export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-center pt-24 pb-16"
    >
      <div className="container-page grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CornerLabel>{`00 / Intro · ${profile.location}`}</CornerLabel>
          <h1 id="hero-title" className="text-display mt-6 font-serif font-light">
            {profile.name}
          </h1>
          <p className="text-h3 mt-6 max-w-[22ch] font-serif leading-snug sm:max-w-[28ch] sm:text-[2rem]">
            {profile.tagline}
          </p>
          <p className="text-ink-muted mt-6 max-w-[60ch]">{profile.subtitle}</p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <EmailButton email={profile.email} location="hero" />
            <a
              href="#thesis"
              className="label border-ink hover:border-signal-deep hover:text-signal-deep border-b pb-1 transition-colors"
            >
              View work ↓
            </a>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-[520px]">
            <HeroVisual />
          </div>
        </div>
      </div>
      <a
        href="#thesis"
        className="label text-ink-muted hover:text-ink absolute bottom-6 left-1/2 -translate-x-1/2"
      >
        Scroll
      </a>
    </section>
  );
}
