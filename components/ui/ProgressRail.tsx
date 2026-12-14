'use client';

import { useEffect, useState } from 'react';
import { sections, type SectionId } from '@/content/sections';

/**
 * Thin vertical rail on the right showing the current chapter.
 * Decorative (the nav covers navigation), so it is hidden from assistive tech.
 */
export function ProgressRail() {
  const [active, setActive] = useState<SectionId>('hero');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      // A section counts as active when it crosses the middle of the viewport.
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 lg:block xl:right-5"
    >
      <div className="relative flex flex-col items-end gap-5 py-2">
        <div className="bg-rule absolute top-0 right-[3px] h-full w-px" />
        <div
          className="bg-ink absolute top-0 right-[3px] w-px origin-top"
          style={{ height: '100%', transform: `scaleY(${progress})` }}
        />
        {sections.map((s, i) => {
          const isActive = s.id === active;
          return (
            <div key={s.id} className="relative flex items-center gap-3">
              <span
                // The chapter name only appears where there is room beside the 1280px column.
                className={`label hidden transition-opacity duration-300 min-[1600px]:inline ${isActive ? 'text-ink opacity-100' : 'opacity-0'}`}
              >
                {String(i).padStart(2, '0')} / {s.label}
              </span>
              <span
                className={`block size-[7px] border transition-colors duration-300 ${
                  isActive ? 'border-signal bg-signal' : 'border-ink-muted bg-paper'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
