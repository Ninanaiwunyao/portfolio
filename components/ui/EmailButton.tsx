'use client';

import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/analytics';

interface EmailButtonProps {
  email: string;
  variant?: 'primary' | 'large';
  label?: string;
  location: 'hero' | 'contact';
}

/**
 * A mailto link that also copies the address, so people without a default mail
 * app still get it. Works as a plain mailto link without JavaScript.
 */
export function EmailButton({
  email,
  variant = 'primary',
  label = 'Email me',
  location,
}: EmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function handleClick() {
    track('cta_email_click', { location });
    try {
      await navigator.clipboard.writeText(email);
      track('email_copy', { location });
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard can be blocked (permissions, insecure context); mailto still opens.
    }
  }

  const base =
    'group inline-flex items-center gap-3 rounded-[3px] bg-ink text-paper transition-colors duration-300 ease-out-expo hover:bg-signal-deep';
  const size =
    variant === 'large'
      ? 'px-7 py-5 font-serif text-[clamp(1.5rem,1rem+2.4vw,2.75rem)] leading-none tracking-tight'
      : 'px-5 py-3 text-[0.95rem] font-medium';

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <a href={`mailto:${email}`} onClick={handleClick} className={`${base} ${size}`}>
        <span>{label}</span>
        <span
          aria-hidden="true"
          className="ease-out-expo transition-transform duration-300 group-hover:translate-x-1"
        >
          →
        </span>
      </a>
      <span role="status" aria-live="polite" className="label text-signal-deep">
        {copied ? 'Copied ✓' : ''}
      </span>
    </span>
  );
}
