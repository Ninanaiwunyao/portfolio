'use client';

import { useEffect, useRef, useState } from 'react';
import { FRAME, heroDefects } from '@/lib/layouts';
import { defectCopy, scannerCopy } from '@/content/scanner';

interface DefectMarkersProps {
  found: boolean[];
  /** The render loop writes each label's screen position into these elements. */
  labelRefs: React.RefObject<(HTMLDivElement | null)[]>;
}

/**
 * DOM labels for found defects (mono "type · conf 0.92"), pinned to the 3D boxes.
 * Each label is a real button that opens a short card about that defect type.
 */
export function DefectMarkers({ found, labelRefs }: DefectMarkersProps) {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <div ref={root} className="pointer-events-none absolute inset-0">
      {heroDefects.map((d, i) => {
        const isFound = found[i] ?? false;
        const copy = defectCopy[d.type];
        const cardId = `defect-card-${d.type}`;
        // Cards for defects on the right half open leftwards so they stay on screen.
        const alignRight = d.x + d.w / 2 > FRAME.width / 2;
        return (
          <div
            key={d.type}
            ref={(el) => {
              if (labelRefs.current) labelRefs.current[i] = el;
            }}
            className="absolute top-0 left-0 will-change-transform"
            // The open card sits above every other label.
            style={{ visibility: isFound ? 'visible' : 'hidden', zIndex: open === i ? 20 : 1 }}
          >
            <button
              type="button"
              aria-expanded={open === i}
              aria-controls={cardId}
              aria-label={`${copy.title} defect, confidence ${d.confidence.toFixed(2)}. What is this?`}
              onClick={() => setOpen(open === i ? null : i)}
              className={`bg-paper/85 text-signal-deep hover:bg-signal hover:text-paper pointer-events-auto absolute cursor-pointer ${d.labelRight ? 'right-0' : 'left-0'} ${d.labelBelow ? 'top-1' : 'bottom-1'} px-1 font-mono text-[0.68rem] leading-tight whitespace-nowrap transition-[opacity,background-color] duration-300 ${
                isFound ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {d.type} · conf {d.confidence.toFixed(2)}
            </button>
            {open === i && (
              <div
                id={cardId}
                role="group"
                aria-label={copy.title}
                className={`border-ink bg-paper pointer-events-auto absolute z-10 w-64 ${d.labelBelow ? 'top-7' : 'top-2'} rounded-[2px] border p-4 text-left shadow-[4px_4px_0_var(--rule)] ${
                  alignRight ? 'right-[-40px]' : 'left-0'
                }`}
              >
                <p className="label text-signal-deep">{copy.title}</p>
                <p className="mt-2 text-[0.92rem] leading-snug">{copy.body}</p>
                <p className="border-rule text-ink-muted mt-3 border-t pt-3 text-[0.85rem] leading-snug">
                  {scannerCopy.cardFootnote}{' '}
                  <a
                    href="#thesis"
                    className="text-ink hover:text-signal-deep underline underline-offset-2"
                  >
                    Read Chapter 01
                  </a>
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(null)}
                  className="label text-ink-muted hover:text-ink mt-3"
                >
                  {scannerCopy.close}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
