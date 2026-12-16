/** Client-side capability checks for the 3D fallback strategy (PRD 4.4). */

export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function isMobileDevice(): boolean {
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && window.matchMedia('(pointer: coarse)').matches)
  );
}

/** Mobile device with 4 or fewer cores: gets the static poster instead of WebGL. */
export function isLowEndMobile(): boolean {
  const cores = navigator.hardwareConcurrency ?? 8;
  return isMobileDevice() && cores <= 4;
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
