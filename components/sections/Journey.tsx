import { journey } from '@/content/journey';
import { Rich } from '@/components/ui/Rich';
import { CornerLabel } from '@/components/ui/CornerLabel';
import { JourneyControls } from './JourneyControls';

export function Journey() {
  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="section-y border-rule border-t"
    >
      <div className="container-page flex flex-wrap items-end justify-between gap-6">
        <div>
          <CornerLabel>05 / Journey</CornerLabel>
          <h2 id="journey-title" className="text-h2 mt-4 font-serif">
            Journey
          </h2>
          <p className="text-ink-muted mt-4 max-w-[52ch]">
            Newest first. Sales, teaching and finance taught me to explain technical work to people
            who are not engineers.
          </p>
        </div>
        <JourneyControls trackId="journey-track" />
      </div>

      {/* Horizontal track: scrollable by trackpad, shift+wheel, keyboard arrows or the buttons. */}
      <div
        id="journey-track"
        tabIndex={0}
        role="region"
        aria-label="Timeline, scroll horizontally"
        className="no-scrollbar mt-12 snap-x snap-mandatory overflow-x-auto scroll-smooth focus-visible:outline-offset-[-2px]"
      >
        <ol className="flex w-max gap-0 px-5 md:px-10 xl:px-[max(2.5rem,calc((100vw-1280px)/2+2.5rem))]">
          {journey.map((entry, i) => (
            <li
              key={`${entry.org}-${i}`}
              className="border-ink relative w-[78vw] max-w-[320px] shrink-0 snap-start border-t pt-6 pr-8 sm:w-[300px]"
            >
              <span aria-hidden="true" className="bg-ink absolute -top-[4px] left-0 size-[7px]" />
              <p className="label text-ink-muted">
                <Rich text={entry.period} />
              </p>
              <h3 className="text-h3 mt-3 font-serif">{entry.org}</h3>
              <p className="mt-1 text-[0.95rem]">{entry.role}</p>
              <p className="text-ink-muted mt-4 text-[0.95rem]">{entry.takeaway}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
