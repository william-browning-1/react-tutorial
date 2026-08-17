import { useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useRenderCount } from '@/hooks/useRenderCount';
import { RenderHighlight } from '@/components/ui/RenderHighlight';
import { cn } from '@/utils/cn';

/**
 * Counter — one self-contained piece of state.
 *
 * CONCEPT: `useState` returns a pair: the current value, and a function to
 * request a new one. The array destructuring is just convention — the names
 * are yours to pick, which is why you see [count, setCount] and not a fixed
 * API.
 *
 * The critical idea this component demonstrates: **state belongs to the
 * instance, not the component**. Three <Counter /> elements on one page have
 * three completely separate `count` values. The component is the recipe; each
 * element that React mounts gets its own copy of the ingredients.
 *
 * RULES:
 *   1. Hooks run at the top level only — never inside an if, a loop, or a
 *      nested function. React matches hooks to state by call order, so a
 *      conditional hook shifts every later hook onto the wrong slot.
 *   2. Never assign to the state variable directly. `count = 5` changes a
 *      local variable and nothing else; React never learns about it.
 *   3. Calling the setter with the value it already has is a no-op — React
 *      bails out instead of re-rendering.
 */

interface CounterProps {
  /** Shown above the number, e.g. 'Counter A'. */
  label: string;
  /** Starting value. Only ever read on the first render — see below. */
  initial?: number;
  /** Amount added or removed per click. Demonstrates props + state together. */
  step?: number;
}

export function Counter({ label, initial = 0, step = 1 }: CounterProps) {
  /**
   * PITFALL: `initial` is read exactly once, when this instance first mounts.
   * Passing a different `initial` later does NOT reset the counter — the state
   * already exists and React keeps it. This surprises people constantly, and
   * it is why props named `initialX` or `defaultX` signal "seed value only".
   *
   * EXERCISE: to genuinely reset a component from the outside, change its
   * `key`. A new key means a new instance, and a new instance means new state.
   */
  const [count, setCount] = useState(initial);

  const renders = useRenderCount();

  return (
    <RenderHighlight count={renders} label={label}>
      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
          <code className="font-mono text-xs text-muted">step={`{${step}}`}</code>
        </div>

        <p
          // Keyed on the value so the number itself flashes when it changes,
          // independently of the surrounding render ring.
          key={count}
          className={cn(
            'mt-2 font-mono text-4xl font-semibold tabular-nums',
            count === 0 ? 'text-muted' : 'text-text',
          )}
        >
          {count}
        </p>

        <div className="mt-3 flex items-center gap-2">
          {/* LEARN: the updater form `c => c - step` is the safe default. It
              receives the value React is about to commit rather than the
              `count` captured when this render ran — which matters the moment
              two updates happen before the next render. The batching demo
              below makes the difference visible. */}
          <button
            type="button"
            onClick={() => setCount((c) => c - step)}
            aria-label={`Decrease ${label}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Minus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setCount((c) => c + step)}
            aria-label={`Increase ${label}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="h-4 w-4" />
          </button>

          <button
            type="button"
            // Passing a plain value is fine here: the new state does not
            // depend on the old one, so there is nothing stale to capture.
            onClick={() => setCount(initial)}
            aria-label={`Reset ${label}`}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </RenderHighlight>
  );
}
