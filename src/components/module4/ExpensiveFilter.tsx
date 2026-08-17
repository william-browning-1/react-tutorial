import { useMemo, useState } from 'react';
import { Gauge, Plus } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { ControlRow } from '@/components/ui/ControlRow';
import { TextInput } from '@/components/ui/TextInput';
import { Select } from '@/components/ui/Select';
import { Slider } from '@/components/ui/Slider';
import { Toggle } from '@/components/ui/Toggle';
import { RenderHighlight } from '@/components/ui/RenderHighlight';
import { useRenderCount } from '@/hooks/useRenderCount';
import { useChangedKeys } from '@/hooks/useChangedKeys';
import {
  CATEGORY_OPTIONS,
  DATASET_SIZE,
  MEMO_COMPARISON,
  PRODUCTS,
  filterProducts,
} from '@/config/module4Data';
import { cn } from '@/utils/cn';
import type { Product } from '@/types';

/**
 * ExpensiveFilter — useMemo, with a stopwatch attached.
 *
 * CONCEPT: `useMemo` caches the *result* of a calculation between renders. On
 * each render React compares the dependency array; if nothing changed, it
 * hands back the previous value and never calls your function.
 *
 * That only pays off when two things are true:
 *   1. the calculation is genuinely expensive, and
 *   2. the component re-renders for reasons unrelated to that calculation.
 *
 * The "unrelated counter" below supplies the second condition. Click it with
 * the memo off and the filter runs again for no reason — the timing readout
 * shows the cost. Turn the memo on and the same click is free.
 *
 * PITFALL: useMemo is a performance hint, not a guarantee. React is allowed to
 * discard cached values, so never put anything load-bearing inside it — no
 * subscriptions, no mutations, nothing another render depends on for
 * correctness.
 */
export function ExpensiveFilter() {
  const [query, setQuery] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [category, setCategory] = useState<string>('All');
  const [useMemoEnabled, setUseMemoEnabled] = useState(true);
  const [unrelated, setUnrelated] = useState(0);

  const renders = useRenderCount();

  /**
   * LEARN: the hook is called unconditionally — the `if` lives *inside* the
   * memo body, never around the `useMemo` call itself. Hooks are matched to
   * their state by call order, so skipping one would shift every later hook
   * onto the wrong slot. The toggle changes what the memo computes, not
   * whether the hook runs.
   *
   * `useMemoEnabled` is in the dependency array because the body reads it.
   * Leaving it out would be the classic stale-closure bug.
   */
  const memoised = useMemo(() => {
    if (!useMemoEnabled) return null;
    const started = performance.now();
    const result = filterProducts(PRODUCTS, { query, minRating, category });
    return { result, duration: performance.now() - started };
  }, [query, minRating, category, useMemoEnabled]);

  /**
   * Did the memo actually recompute this render, or hand back the cached
   * object? Identity answers it: a cached memo returns the very same object.
   * Without this the readout would show the duration from whenever the value
   * was last computed, making a free render look expensive.
   */
  const { changed, isFirstRender } = useChangedKeys({ memoised });
  const memoRecomputed = isFirstRender || changed.includes('memoised');

  let visible: Product[];
  let lastDurationMs: number;

  if (memoised) {
    visible = memoised.result;
    lastDurationMs = memoRecomputed ? memoised.duration : 0;
  } else {
    // No memo: this runs on every single render, including the ones caused by
    // the unrelated counter below.
    const started = performance.now();
    visible = filterProducts(PRODUCTS, { query, minRating, category });
    lastDurationMs = performance.now() - started;
  }

  const isSlow = lastDurationMs > 8;

  return (
    <div className="space-y-4">
      <RenderHighlight count={renders} label="ExpensiveFilter">
        <div className="grid gap-5 rounded-xl border border-border bg-surface p-4 lg:grid-cols-2">
          <div className="divide-y divide-border">
            <ControlRow
              label="query"
              value={`"${query}"`}
              hint="A real dependency — changing it must recompute."
            >
              <TextInput
                label="Search products"
                value={query}
                onChange={setQuery}
                placeholder="e.g. Aurora"
                maxLength={30}
              />
            </ControlRow>

            <ControlRow label="category" value={`"${category}"`}>
              <Select
                label="Category"
                value={category}
                options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
                onChange={setCategory}
              />
            </ControlRow>

            <ControlRow label="minRating" value={`{${minRating.toFixed(1)}}`}>
              <Slider
                label="Minimum rating"
                value={minRating}
                onChange={setMinRating}
                min={0}
                max={5}
                step={0.5}
              />
            </ControlRow>

            <ControlRow
              label="useMemo"
              value={useMemoEnabled ? 'enabled' : 'DISABLED'}
              hint="Turn this off, then press the unrelated counter."
            >
              <Toggle
                label="Wrap the filter in useMemo"
                checked={useMemoEnabled}
                onChange={setUseMemoEnabled}
              />
            </ControlRow>
          </div>

          <div className="space-y-3">
            <div
              className={cn(
                'rounded-lg border p-3',
                isSlow ? 'border-pitfall/50 bg-pitfall-soft' : 'border-border',
              )}
            >
              <div className="flex items-center gap-2 text-muted">
                <Gauge className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Filter cost this render
                </span>
              </div>
              <p
                key={`${renders}-${lastDurationMs.toFixed(1)}`}
                className={cn(
                  'mt-1 font-mono text-3xl font-semibold tabular-nums',
                  isSlow ? 'text-pitfall' : 'text-learn',
                )}
              >
                {lastDurationMs.toFixed(1)}
                <span className="ml-1 text-sm font-normal text-muted">ms</span>
              </p>
              <p className="mt-1 text-xs text-muted">
                {lastDurationMs < 0.05
                  ? 'Cached — the function never ran.'
                  : `Scanned ${DATASET_SIZE.toLocaleString()} items.`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setUnrelated((u) => u + 1)}
              className="w-full rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-sm font-medium text-accent hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Plus className="mr-1 inline h-4 w-4" aria-hidden="true" />
              Unrelated state: {unrelated}
            </button>
            <p className="text-xs leading-relaxed text-muted">
              This counter has nothing to do with the filter. It only forces a re-render — which is
              exactly the situation useMemo exists for.
            </p>

            <div className="rounded-lg border border-border p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Results</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-text">
                {visible.length.toLocaleString()}
                <span className="ml-1 text-xs font-normal text-muted">
                  / {DATASET_SIZE.toLocaleString()}
                </span>
              </p>
              <ul className="mt-2 space-y-0.5">
                {/* Only the first few are rendered. Painting 4,000 rows would
                    add DOM cost on top of the filter cost and muddy the
                    measurement — list virtualisation is its own topic. */}
                {visible.slice(0, 4).map((p) => (
                  <li key={p.id} className="truncate font-mono text-xs text-muted">
                    {p.name} · {p.rating}★
                  </li>
                ))}
                {visible.length > 4 && (
                  <li className="font-mono text-xs text-muted opacity-60">
                    …and {(visible.length - 4).toLocaleString()} more
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </RenderHighlight>

      <CodeBlock code={MEMO_COMPARISON} filename="with and without the memo" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="Typing is supposed to be slow here">
          Changing the query is a real dependency change, so the filter must run again whether or
          not it is memoised. useMemo does not make the work faster — it only skips work that would
          have produced the same answer.
        </Callout>

        <Callout variant="pitfall" title="The dependency array is not optional">
          Leave a value out and the memo returns a stale result computed from old inputs. That is
          worse than no memo at all: the UI shows data that no longer matches its inputs, and
          nothing crashes to tell you.
        </Callout>
      </div>

      <Callout variant="exercise" title="Feel the difference">
        Turn useMemo off and click “Unrelated state” a few times — the cost readout jumps every
        click and the button feels sticky. Turn it back on and click again: the readout drops to
        cached and the click is instant. Now type in the query box with the memo on; it is slow
        again, because that input genuinely changed a dependency.
      </Callout>
    </div>
  );
}
