import type { ReactNode } from 'react';

/**
 * ControlRow — label on top, control below, live value on the right.
 *
 * CONCEPT: a layout-only component. It has no state and no behaviour, which
 * makes it trivially reusable and impossible to break. Most of a real
 * codebase should look like this.
 */

interface ControlRowProps {
  label: string;
  /** The prop's current value, rendered in mono so it reads as code. */
  value: ReactNode;
  /** Short note under the control explaining the JSX rule it demonstrates. */
  hint?: string;
  children: ReactNode;
}

export function ControlRow({ label, value, hint, children }: ControlRowProps) {
  return (
    <div className="py-3">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-text">{label}</span>
        <code className="shrink-0 rounded bg-surface-2 px-1.5 py-0.5 font-mono text-xs text-accent">
          {value}
        </code>
      </div>
      {children}
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}
