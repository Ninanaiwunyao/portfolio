'use client';

/** Previous / next buttons that scroll the timeline track by roughly one card. */
export function JourneyControls({ trackId }: { trackId: string }) {
  function scrollBy(direction: 1 | -1) {
    const track = document.getElementById(trackId);
    if (!track) return;
    track.scrollBy({ left: direction * 300, behavior: 'smooth' });
  }

  const btn =
    'grid size-11 place-items-center rounded-[2px] border border-ink transition-colors duration-200 hover:bg-ink hover:text-paper';

  return (
    <div className="flex gap-2">
      <button
        type="button"
        className={btn}
        onClick={() => scrollBy(-1)}
        aria-label="Scroll timeline back"
      >
        ←
      </button>
      <button
        type="button"
        className={btn}
        onClick={() => scrollBy(1)}
        aria-label="Scroll timeline forward"
      >
        →
      </button>
    </div>
  );
}
