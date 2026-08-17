import { Play, RefreshCw, Square, Info, Trash2 } from 'lucide-react';
import type { EffectEvent, EffectEventKind } from '@/types';
import { cn } from '@/utils/cn';

/**
 * EffectTimeline — the visual read-out of when effects ran and cleaned up.
 *
 * CONCEPT: effects are invisible. They happen after paint, in an order most
 * people guess wrong, and the cleanup function is the part nobody sees at all.
 * This panel makes the sequence concrete: mount, update, cleanup, in the order
 * React actually ran them.
 *
 * The one thing to watch for across every demo on this page: **cleanup runs
 * before the next effect, not after it.** React tears down the old effect,
 * then sets up the new one.
 */

const KIND_STYLES: Record<EffectEventKind, { icon: typeof Play; dot: string; text: string; label: string }> = {
  mount: { icon: Play, dot: 'bg-learn', text: 'text-learn', label: 'mount' },
  update: { icon: RefreshCw, dot: 'bg-accent', text: 'text-accent', label: 'update' },
  cleanup: { icon: Square, dot: 'bg-exercise', text: 'text-exercise', label: 'cleanup' },
  info: { icon: Info, dot: 'bg-muted', text: 'text-muted', label: 'info' },
};

interface EffectTimelineProps {
  events: EffectEvent[];
  onClear?: () => void;
  /** Shown when nothing has happened yet. */
  emptyHint?: string;
  className?: string;
}

export function EffectTimeline({ events, onClear, emptyHint, className }: EffectTimelineProps) {
  return (
    <div className={cn('rounded-xl border border-border bg-surface', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Effect timeline</h4>
        {onClear && events.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {/* aria-live announces new entries to screen readers as they arrive.
          'polite' waits for a pause rather than interrupting. */}
      <ol
        aria-live="polite"
        className="max-h-64 min-h-32 overflow-y-auto p-2 font-mono text-xs"
      >
        {events.length === 0 && (
          <li className="px-1.5 py-3 font-sans text-sm text-muted">
            {emptyHint ?? 'Nothing yet — interact with the demo above.'}
          </li>
        )}

        {events.map((event) => {
          const style = KIND_STYLES[event.kind];
          const Icon = style.icon;

          return (
            // `key` is the monotonic event id, never the array index — new
            // entries are prepended, so every index shifts on each insert and
            // React would reuse the wrong DOM node for the wrong entry.
            <li
              key={event.id}
              className="flex items-start gap-2 rounded-md px-1.5 py-1.5 animate-flash"
            >
              <span className={cn('mt-1 h-1.5 w-1.5 shrink-0 rounded-full', style.dot)} />
              <Icon className={cn('mt-0.5 h-3 w-3 shrink-0', style.text)} aria-hidden="true" />
              <span className={cn('shrink-0 font-semibold uppercase', style.text)}>
                {style.label}
              </span>
              <span className="min-w-0 flex-1 text-text">
                {event.label}
                {event.detail && <span className="ml-1 text-muted">{event.detail}</span>}
              </span>
              <time className="shrink-0 text-muted tabular-nums">{event.at}</time>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
