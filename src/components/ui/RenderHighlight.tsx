import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * RenderHighlight — flashes a ring around its children every time they render,
 * and shows a live render counter.
 *
 * CONCEPT: restarting a CSS animation is awkward, because re-applying a class
 * that is already there does nothing. The reliable trick is to make React
 * *replace* the element: give it a `key` that changes, and React unmounts the
 * old node and mounts a new one, so the animation runs from the start.
 *
 * LEARN: notice the key is on a throwaway overlay <span>, never on `children`.
 * Keying the children would remount them too — and remounting a component
 * destroys its state, which would reset the very counters we are watching.
 * This is the difference between "redraw this decoration" and "throw this
 * component away", and `key` is what decides which one you get.
 */

interface RenderHighlightProps {
  /** Render count from useRenderCount(). Drives both the badge and the ring. */
  count: number;
  children: ReactNode;
  /** Hidden from the ring, e.g. 'Counter A'. Used for the badge tooltip. */
  label?: string;
  className?: string;
}

export function RenderHighlight({ count, children, label, className }: RenderHighlightProps) {
  return (
    <div className={cn('relative', className)}>
      {children}

      {/* The overlay is purely decorative: no pointer events, no content, and
          aria-hidden so screen readers never announce it. */}
      <span
        key={count}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl animate-render-ring"
      />

      <span
        key={`badge-${count}`}
        title={label ? `${label} has rendered ${count} times` : undefined}
        className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent-soft px-1.5 font-mono text-xs font-semibold text-accent tabular-nums shadow-sm animate-render-badge"
      >
        {count}
      </span>
    </div>
  );
}
