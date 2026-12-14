'use client';

import { useState } from 'react';
import { track } from '@/lib/analytics';

/** One-click copy of the email address, with a visible confirmation. */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      track('email_copy', { location: 'contact-copy' });
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2400);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="label border-ink text-ink hover:border-signal-deep hover:text-signal-deep inline-flex items-center gap-2 border-b pb-0.5 transition-colors"
    >
      <span aria-live="polite">
        {state === 'copied'
          ? 'Copied ✓'
          : state === 'failed'
            ? 'Copy failed — select the address'
            : 'Copy email'}
      </span>
    </button>
  );
}
