import type { DefectType } from '@/lib/layouts';

/** Copy for the hero Scanner (PRD 4.1, 4.3). */
export const scannerCopy = {
  hintPointer: 'Move your cursor over the page to scan it',
  hintTouch: 'Tap the page to scan it',
  counter: (found: number, total: number) => `defects found ${found}/${total}`,
  allClear: "All clear. Now imagine what I'd do with your product.",
  cardFootnote: 'Spotting defects like this automatically is what my thesis is about.',
  close: 'Close',
};

export const defectCopy: Record<DefectType, { title: string; body: string }> = {
  overlap: {
    title: 'Overlap',
    body: 'Two elements share the same space, so one hides part of the other.',
  },
  'text-overflow': {
    title: 'Text overflow',
    body: 'Text runs past the edge of the box that should contain it.',
  },
  misaligned: {
    title: 'Misaligned element',
    body: 'A button sits a few pixels off the line its neighbour follows.',
  },
  'low-contrast': {
    title: 'Low contrast',
    body: 'Text is too faint against its background to read comfortably.',
  },
  clipped: {
    title: 'Clipped element',
    body: 'A container cuts off part of an element, so some of it is never shown.',
  },
};
