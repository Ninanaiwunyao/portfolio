/**
 * Static SVG "wireframe web page being scanned". Shown before the 3D scene loads
 * (phase 2) and used as the no-WebGL / reduced-motion fallback. Decorative only.
 */
export function HeroPoster({ className = '' }: { className?: string }) {
  const ink = 'var(--ink)';
  const signal = 'var(--signal)';
  const stroke = {
    fill: 'none',
    stroke: ink,
    strokeWidth: 1,
    vectorEffect: 'non-scaling-stroke' as const,
  };

  return (
    <div aria-hidden="true" className={`[perspective:1400px] ${className}`}>
      <svg
        viewBox="0 0 480 380"
        className="h-auto w-full [transform:rotateX(12deg)_rotateY(-18deg)] [transform-style:preserve-3d]"
        role="presentation"
      >
        {/* Browser frame */}
        <rect x="10" y="10" width="460" height="360" {...stroke} />
        <line x1="10" y1="34" x2="470" y2="34" {...stroke} />
        {[24, 36, 48].map((cx) => (
          <circle key={cx} cx={cx} cy="22" r="3.5" {...stroke} />
        ))}
        <rect x="120" y="16" width="240" height="12" {...stroke} />

        {/* Site nav */}
        <rect x="30" y="50" width="56" height="10" {...stroke} />
        {[300, 340, 380, 420].map((x) => (
          <line key={x} x1={x} y1="55" x2={x + 26} y2="55" {...stroke} />
        ))}

        {/* Hero text block */}
        <line x1="30" y1="92" x2="230" y2="92" {...stroke} strokeWidth={2} />
        <line x1="30" y1="108" x2="200" y2="108" {...stroke} strokeWidth={2} />
        {[128, 140, 152].map((y, i) => (
          <line key={y} x1="30" y1={y} x2={210 - i * 22} y2={y} {...stroke} />
        ))}
        {/* Misaligned button: deliberately offset */}
        <rect x="38" y="170" width="72" height="22" {...stroke} />
        <rect x="118" y="166" width="72" height="22" {...stroke} />

        {/* Hero image box */}
        <rect x="260" y="78" width="190" height="120" {...stroke} />
        <line x1="260" y1="78" x2="450" y2="198" {...stroke} opacity={0.5} />
        <line x1="450" y1="78" x2="260" y2="198" {...stroke} opacity={0.5} />

        {/* Cards row */}
        <rect x="30" y="222" width="126" height="124" {...stroke} />
        <rect x="168" y="222" width="126" height="124" {...stroke} />
        {/* Overlapping card */}
        <rect x="282" y="230" width="126" height="116" {...stroke} />
        {[30, 168].map((x) => (
          <g key={x}>
            <rect x={x + 10} y="232" width="106" height="52" {...stroke} />
            <line x1={x + 10} y1="298" x2={x + 96} y2="298" {...stroke} />
            <line x1={x + 10} y1="310" x2={x + 80} y2="310" {...stroke} />
          </g>
        ))}
        {/* Overflowing text line runs past its card */}
        <line x1="178" y1="324" x2="318" y2="324" {...stroke} />
        <line x1="292" y1="296" x2="390" y2="296" {...stroke} />
        <rect x="420" y="222" width="30" height="124" {...stroke} opacity={0.4} />

        {/* Defect annotations */}
        <g fill="none" stroke={signal} strokeWidth={1.5} vectorEffect="non-scaling-stroke">
          <rect x="276" y="216" width="26" height="136" />
          <rect x="172" y="316" width="152" height="16" />
          <rect x="112" y="160" width="84" height="34" />
        </g>
        <g
          fontFamily="var(--font-mono), monospace"
          fontSize="8.5"
          fill={signal}
          letterSpacing="0.04em"
        >
          <text x="304" y="212">
            overlap · conf 0.92
          </text>
          <text x="172" y="346" dy="10">
            text-overflow · conf 0.87
          </text>
          <text x="112" y="156">
            misaligned · conf 0.81
          </text>
        </g>

        {/* Scan beam */}
        <circle cx="300" cy="290" r="70" fill="var(--signal-soft)" />
      </svg>
      <p className="label text-ink-muted mt-4 text-right">defects found 3/5</p>
    </div>
  );
}
