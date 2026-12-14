'use client';

import { track, type AnalyticsEvent } from '@/lib/analytics';

interface TrackedLinkProps {
  href: string;
  event: AnalyticsEvent;
  className?: string;
  external?: boolean;
  download?: boolean;
  children: React.ReactNode;
}

/** A plain anchor that also records an analytics event. Works without JavaScript. */
export function TrackedLink({
  href,
  event,
  className,
  external,
  download,
  children,
}: TrackedLinkProps) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => track(event)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(download ? { download: '' } : {})}
    >
      {children}
    </a>
  );
}
