import { Fragment } from 'react';

const TODO_PATTERN = /(\[TODO[^\]]*\])/g;

export function isTodo(text: string): boolean {
  return text.includes('[TODO');
}

/** A visible placeholder for content that has not been confirmed yet. */
export function TodoMark({ children }: { children: React.ReactNode }) {
  return (
    <mark className="label border-signal-deep bg-signal-soft text-signal-deep rounded-[2px] border border-dashed px-1.5 py-0.5 text-[0.72rem] normal-case">
      {children}
    </mark>
  );
}

/** Renders a content string, turning any [TODO ...] marker into a visible placeholder. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(TODO_PATTERN).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        isTodo(part) ? <TodoMark key={i}>{part}</TodoMark> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}
