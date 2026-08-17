import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * Panel — the base container every lesson section sits in.
 *
 * CONCEPT: this is composition. Panel knows nothing about props, state, or
 * effects; it knows about a border, a heading, and a slot. Every module reuses
 * it, and none of them had to ask for a new variant.
 *
 * WHEN TO USE: any time you notice three components repeating the same
 * wrapper markup. Extract the wrapper, pass the differences as props.
 */

interface PanelProps {
  title: string;
  /** Optional one-line explanation shown under the title. */
  description?: string;
  /** Small number badge on the left, e.g. the section number. */
  step?: number;
  /** Anything rendered in the top-right of the header, e.g. a tab switcher. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ title, description, step, action, children, className }: PanelProps) {
  return (
    <section
      className={cn(
        'rounded-xl border border-border bg-surface shadow-sm overflow-hidden',
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex items-start gap-3 min-w-0">
          {/* LEARN: `step !== undefined` rather than `step &&`. With `&&`, a
              step of 0 would be falsy and React would render the number 0 on
              screen instead of the badge. This bites people constantly with
              array lengths: {items.length && <List/>} prints a bare 0. */}
          {step !== undefined && (
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent-soft text-xs font-semibold text-accent">
              {step}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-text">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
