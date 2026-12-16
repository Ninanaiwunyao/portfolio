import { FRAME, heroDefects, heroElements, type WireElement } from '@/lib/layouts';

/**
 * Static SVG of the wireframe page, drawn from the same layout data as the 3D scene.
 * Shown before the 3D scene loads, and kept as the fallback for reduced motion,
 * no WebGL and low-end mobile devices. Decorative only.
 */

function Element({ el }: { el: WireElement }) {
  const common = {
    fill: 'none',
    stroke: 'var(--ink)',
    strokeWidth: el.weight ?? 1,
    opacity: el.alpha ?? 1,
    vectorEffect: 'non-scaling-stroke' as const,
  };
  switch (el.kind) {
    case 'rect':
      return <rect x={el.x} y={el.y} width={el.w} height={el.h} {...common} />;
    case 'line':
      return (
        <line x1={el.x} y1={el.y + el.h / 2} x2={el.x + el.w} y2={el.y + el.h / 2} {...common} />
      );
    case 'circle':
      return <circle cx={el.x + el.w / 2} cy={el.y + el.h / 2} r={(el.w / 2) * 0.85} {...common} />;
    case 'cross':
      return (
        <g {...common}>
          <rect x={el.x} y={el.y} width={el.w} height={el.h} />
          <g opacity={0.5}>
            <line x1={el.x} y1={el.y} x2={el.x + el.w} y2={el.y + el.h} />
            <line x1={el.x + el.w} y1={el.y} x2={el.x} y2={el.y + el.h} />
          </g>
        </g>
      );
  }
}

export function HeroPoster({ className = '' }: { className?: string }) {
  const shown = heroDefects.filter((d) => d.onPoster);
  return (
    <div aria-hidden="true" className={`[perspective:1400px] ${className}`}>
      <svg
        viewBox={`0 0 ${FRAME.width} ${FRAME.height}`}
        className="h-auto w-full [transform:rotateX(12deg)_rotateY(18deg)] overflow-visible"
      >
        {heroElements.map((el, i) => (
          <Element key={i} el={el} />
        ))}

        {/* Static scan beam over the overlap defect */}
        <circle cx="300" cy="290" r="64" fill="var(--signal-soft)" />

        <g fill="none" stroke="var(--signal)" strokeWidth={1.5} vectorEffect="non-scaling-stroke">
          {shown.map((d) => (
            <rect key={d.type} x={d.x} y={d.y} width={d.w} height={d.h} />
          ))}
        </g>
        <g
          fontFamily="var(--font-mono), monospace"
          fontSize="8.5"
          fill="var(--signal-deep)"
          letterSpacing="0.04em"
        >
          {shown.map((d) => (
            <text key={d.type} x={d.x} y={d.y - 4}>
              {d.type} · conf {d.confidence.toFixed(2)}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
}
