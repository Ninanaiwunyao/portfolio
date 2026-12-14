/** Small coordinate-style annotation, e.g. "01 / THESIS". Decorative. */
export function CornerLabel({
  children,
  className = '',
}: {
  children: string;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`label text-ink-muted select-none ${className}`}>
      {children}
    </span>
  );
}
