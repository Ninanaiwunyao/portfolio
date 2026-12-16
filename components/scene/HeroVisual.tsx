'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { HeroPoster } from './HeroPoster';
import { heroDefects } from '@/lib/layouts';
import { REDUCED_MOTION_QUERY, isLowEndMobile, supportsWebGL } from '@/lib/device';
import { scannerCopy } from '@/content/scanner';

const ScannerCanvas = dynamic(() => import('./ScannerCanvas'), { ssr: false });

/**
 * pending: server render and first client paint, poster only.
 * poster:  reduced motion, no WebGL, low-end mobile or a lost WebGL context.
 * scanner: the interactive 3D scene, faded in over the poster once it has drawn.
 */
type Mode = 'pending' | 'poster' | 'scanner';

const total = heroDefects.length;
const posterFound = heroDefects.filter((d) => d.onPoster).length;

export function HeroVisual() {
  const [mode, setMode] = useState<Mode>('pending');
  const [ready, setReady] = useState(false);
  const [touch, setTouch] = useState(false);
  const [foundCount, setFoundCount] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
    const decide = () => {
      setMode(reduced.matches || !supportsWebGL() || isLowEndMobile() ? 'poster' : 'scanner');
    };
    setTouch(window.matchMedia('(pointer: coarse)').matches);
    decide();
    reduced.addEventListener('change', decide);
    return () => reduced.removeEventListener('change', decide);
  }, []);

  const handleReady = useCallback(() => setReady(true), []);
  const handleContextLost = useCallback(() => {
    setReady(false);
    setMode('poster');
  }, []);

  const live = mode === 'scanner' && ready;
  const allClear = live && foundCount === total;

  return (
    <div className="relative">
      <div className="relative">
        <div
          className={`ease-out-expo transition-opacity duration-700 ${live ? 'opacity-0' : 'opacity-100'}`}
        >
          <HeroPoster />
        </div>
        {mode === 'scanner' && (
          <div
            className={`ease-out-expo absolute -inset-x-[6%] -inset-y-[12%] transition-opacity duration-700 ${
              ready ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <ScannerCanvas
              touch={touch}
              onReady={handleReady}
              onFoundCountChange={setFoundCount}
              onContextLost={handleContextLost}
            />
          </div>
        )}
      </div>

      <div
        aria-hidden="true"
        className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
      >
        <p className="label text-ink-muted">
          {live && foundCount === 0
            ? touch
              ? scannerCopy.hintTouch
              : scannerCopy.hintPointer
            : ''}
        </p>
        <p className={`label tabular-nums ${allClear ? 'text-signal-deep' : 'text-ink-muted'}`}>
          {scannerCopy.counter(live ? foundCount : posterFound, total)}
        </p>
      </div>
      <p
        role="status"
        className={`ease-out-expo mt-2 text-right font-serif text-[1.05rem] transition-opacity duration-700 ${
          allClear ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {allClear ? scannerCopy.allClear : ''}
      </p>
    </div>
  );
}
