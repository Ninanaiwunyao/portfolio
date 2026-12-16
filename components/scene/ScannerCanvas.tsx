'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Color, Vector2 } from 'three';
import { heroDefects } from '@/lib/layouts';
import { WireframeUI, type ScannerInput } from './WireframeUI';
import { DefectMarkers } from './DefectMarkers';

interface ScannerCanvasProps {
  /** Touch devices: the beam cruises on its own and a tap scans one spot. */
  touch: boolean;
  onReady: () => void;
  onFoundCountChange: (count: number) => void;
  onContextLost: () => void;
}

/** Reads a colour token from CSS so the scene follows the design tokens. */
function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(value || fallback);
}

/**
 * The hero "Scanner": a wireframe web page the cursor scans for UI defects.
 * Loaded with next/dynamic (ssr: false), so three.js never blocks the first paint.
 */
export default function ScannerCanvas({
  touch,
  onReady,
  onFoundCountChange,
  onContextLost,
}: ScannerCanvasProps) {
  const container = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const input = useRef<ScannerInput>({
    ndc: new Vector2(),
    hasPointer: false,
    lastMove: 0,
    tapNdc: new Vector2(),
    tapUntil: 0,
  });
  const [found, setFound] = useState<boolean[]>(() => heroDefects.map(() => false));
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const colors = useMemo(
    () => ({ ink: cssColor('--ink', '#141414'), signal: cssColor('--signal', '#e5481e') }),
    [],
  );

  // Pointer input, relative to this canvas.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const toNdc = (e: PointerEvent, out: Vector2) => {
      const r = el.getBoundingClientRect();
      out.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      toNdc(e, input.current.ndc);
      input.current.hasPointer = true;
      input.current.lastMove = performance.now();
    };
    const onLeave = () => {
      input.current.hasPointer = false;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      toNdc(e, input.current.tapNdc);
      input.current.tapUntil = performance.now() + 1600;
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', onDown);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', onDown);
    };
  }, []);

  // Stop rendering when the canvas is off screen or the tab is in the background.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? true));
    io.observe(el);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleFound = useCallback((index: number) => {
    setFound((prev) => (prev[index] ? prev : prev.map((f, i) => f || i === index)));
  }, []);

  const foundCount = found.filter(Boolean).length;
  useEffect(() => onFoundCountChange(foundCount), [foundCount, onFoundCountChange]);

  return (
    <div ref={container} className="absolute inset-0 cursor-crosshair touch-pan-y">
      <Canvas
        aria-hidden="true"
        linear
        flat
        dpr={[1, 2]}
        frameloop={onScreen && tabVisible ? 'always' : 'never'}
        camera={{ fov: 30, position: [0, 0, 9], near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.domElement.addEventListener('webglcontextlost', onContextLost, { once: true });
        }}
      >
        <WireframeUI
          input={input}
          touch={touch}
          ink={colors.ink}
          signal={colors.signal}
          labelRefs={labelRefs}
          onFound={handleFound}
          onReady={onReady}
        />
      </Canvas>
      <DefectMarkers found={found} labelRefs={labelRefs} />
    </div>
  );
}
