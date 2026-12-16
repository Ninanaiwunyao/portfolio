/**
 * Layout data for the wireframe "Scanner".
 *
 * Coordinates are in a 480 × 380 design frame (x right, y down), the same space as the
 * static SVG poster, so the poster and the 3D scene draw the exact same page.
 * Phase 3 adds a target layout per chapter (thesis / regulens / neurowatt) on top of `hero`.
 */

export const FRAME = { width: 480, height: 380 } as const;

/** How an element's quad is drawn by the shader. */
export type ElementKind = 'rect' | 'line' | 'cross' | 'circle';

export interface WireElement {
  kind: ElementKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Stroke weight in CSS pixels. Default 1. */
  weight?: number;
  /** Opacity, used for the low-contrast defect. Default 1. */
  alpha?: number;
}

export type DefectType = 'overlap' | 'text-overflow' | 'misaligned' | 'low-contrast' | 'clipped';

export interface Defect {
  type: DefectType;
  /** Bounding box drawn when the defect is found. */
  x: number;
  y: number;
  w: number;
  h: number;
  confidence: number;
  /** Drawn as already found on the static poster. */
  onPoster: boolean;
  /** Put the label under the box instead of above it, to avoid colliding labels. */
  labelBelow?: boolean;
  /** Anchor the label to the box's right edge (for boxes near the right side). */
  labelRight?: boolean;
}

const line = (x: number, y: number, w: number, weight = 1, alpha = 1): WireElement => ({
  kind: 'line',
  x,
  y: y - 3,
  w,
  h: 6,
  weight,
  alpha,
});
const rect = (x: number, y: number, w: number, h: number): WireElement => ({
  kind: 'rect',
  x,
  y,
  w,
  h,
});

export const heroElements: WireElement[] = [
  // Browser chrome
  rect(10, 10, 460, 360),
  line(10, 34, 460),
  { kind: 'circle', x: 20.5, y: 18.5, w: 7, h: 7 },
  { kind: 'circle', x: 32.5, y: 18.5, w: 7, h: 7 },
  { kind: 'circle', x: 44.5, y: 18.5, w: 7, h: 7 },
  rect(120, 16, 240, 12),

  // Site nav
  rect(30, 50, 56, 10),
  line(300, 55, 26),
  line(340, 55, 26),
  line(380, 55, 26),
  line(420, 55, 26),

  // Hero copy
  line(30, 92, 200, 2),
  line(30, 108, 170, 2),
  line(30, 128, 180),
  line(30, 140, 158),
  line(30, 152, 136),

  // Buttons: the second one is deliberately 4px higher (misaligned defect)
  rect(38, 170, 72, 22),
  rect(118, 166, 72, 22),

  // Hero image
  { kind: 'cross', x: 260, y: 78, w: 190, h: 120 },

  // Card 1, with faint text (low-contrast defect)
  rect(30, 222, 126, 124),
  rect(40, 232, 106, 52),
  line(40, 298, 86),
  line(40, 310, 70),
  line(40, 324, 80, 1, 0.22),
  line(40, 334, 58, 1, 0.22),

  // Card 2, with a text line running past its edge (text-overflow defect)
  rect(168, 222, 126, 124),
  rect(178, 232, 106, 52),
  line(178, 298, 86),
  line(178, 324, 140),

  // Card 3 overlaps card 2 (overlap defect)
  rect(282, 230, 126, 116),
  rect(292, 240, 106, 46),
  line(292, 298, 86),

  // Sidebar cut off by the browser frame (clipped defect)
  rect(420, 222, 64, 124),
];

export const heroDefects: Defect[] = [
  { type: 'overlap', x: 276, y: 216, w: 26, h: 136, confidence: 0.92, onPoster: true },
  { type: 'text-overflow', x: 172, y: 316, w: 152, h: 16, confidence: 0.87, onPoster: true },
  { type: 'misaligned', x: 112, y: 160, w: 84, h: 34, confidence: 0.81, onPoster: true },
  {
    type: 'low-contrast',
    x: 34,
    y: 316,
    w: 96,
    h: 24,
    confidence: 0.78,
    onPoster: false,
    labelBelow: true,
  },
  {
    type: 'clipped',
    x: 414,
    y: 216,
    w: 66,
    h: 136,
    confidence: 0.74,
    onPoster: false,
    labelBelow: true,
    labelRight: true,
  },
];

/** Design units per world unit in the 3D scene. */
export const UNITS_PER_WORLD = 100;

/** Centre of an element in world units (y up, origin at the frame centre). */
export function toWorldCenter(el: { x: number; y: number; w: number; h: number }) {
  return {
    x: (el.x + el.w / 2 - FRAME.width / 2) / UNITS_PER_WORLD,
    y: -(el.y + el.h / 2 - FRAME.height / 2) / UNITS_PER_WORLD,
    w: el.w / UNITS_PER_WORLD,
    h: el.h / UNITS_PER_WORLD,
  };
}

/** World point (local to the wireframe group) back to design units. */
export function toDesign(x: number, y: number) {
  return {
    x: x * UNITS_PER_WORLD + FRAME.width / 2,
    y: FRAME.height / 2 - y * UNITS_PER_WORLD,
  };
}
