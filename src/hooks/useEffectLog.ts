import { useCallback, useRef, useState } from 'react';
import type { EffectEvent, EffectEventKind } from '@/types';

/**
 * useEffectLog — collects timestamped lifecycle events for an EffectTimeline.
 *
 * CONCEPT: this exists so effects can announce themselves. React gives you no
 * hook for "tell me when my effect ran"; you find out by putting a call at the
 * top of the effect and another in its cleanup, which is exactly what the
 * demos in this module do.
 *
 * LEARN: `log` is wrapped in useCallback so its identity is stable across
 * renders. That matters enormously here — every demo puts `log` in an effect's
 * dependency array, and a function recreated on each render would change
 * identity every time, re-running the effect on every render and defeating the
 * whole point. This is the single most common cause of "my effect runs
 * forever", and Module 4 covers the referential-equality rule behind it.
 *
 * PITFALL: never call `log` from an effect with no dependency array. Logging
 * sets state, state causes a render, and a depless effect runs after every
 * render — an infinite loop. LifecycleLab demonstrates that deliberately, with
 * a hard cap so the tab survives.
 */
export function useEffectLog(limit = 10) {
  const [events, setEvents] = useState<EffectEvent[]>([]);

  // A ref, not state: bumping the id must not itself trigger a render.
  const nextId = useRef(0);

  const log = useCallback(
    (kind: EffectEventKind, label: string, detail?: string) => {
      const entry: EffectEvent = {
        id: nextId.current++,
        kind,
        label,
        detail,
        at: new Date().toLocaleTimeString(undefined, { hour12: false }),
      };
      // Newest first, trimmed to `limit` so the list cannot grow without bound.
      setEvents((prev) => [entry, ...prev].slice(0, limit));
    },
    [limit],
  );

  const clear = useCallback(() => setEvents([]), []);

  return { events, log, clear };
}
