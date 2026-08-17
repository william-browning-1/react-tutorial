import { useState } from 'react';
import { StateTracker } from './StateTracker';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { RenderHighlight } from '@/components/ui/RenderHighlight';
import { useRenderCount } from '@/hooks/useRenderCount';
import { BATCHING_DIRECT, BATCHING_UPDATER } from '@/config/module2Data';

/**
 * BatchingDemo — why `setCount(count + 1)` three times only adds 1.
 *
 * CONCEPT: state is a **snapshot**. During one render, `count` is a plain
 * const holding the value at that moment. It does not change when you call the
 * setter — the setter schedules a new render, and only the next render sees
 * the new value.
 *
 * So three calls to `setCount(count + 1)` in one handler all read the same
 * `count`, all compute the same answer, and React batches them into a single
 * re-render. Net effect: +1.
 *
 * The updater form `setCount(c => c + 1)` sidesteps this. React queues the
 * function and applies each one to the result of the last, so three queued
 * updaters really do add 3.
 *
 * This is the highest-value 30 seconds in the whole module — let the two
 * numbers below drift apart and the rule explains itself.
 */
export function BatchingDemo() {
  const [direct, setDirect] = useState(0);
  const [updater, setUpdater] = useState(0);
  const renders = useRenderCount();

  /**
   * PITFALL: all three lines read the same `direct` from this render's scope.
   * If direct is 0, every line computes 0 + 1, so state ends at 1 — not 3.
   * Adding a console.log(direct) right after would still print 0, because
   * `direct` is a const in a closure that has already been created.
   */
  const bumpDirect = () => {
    setDirect(direct + 1);
    setDirect(direct + 1);
    setDirect(direct + 1);
  };

  /**
   * Each updater receives the pending value, not the render-time snapshot:
   * 0 -> 1 -> 2 -> 3. One re-render, three applied updates.
   */
  const bumpUpdater = () => {
    setUpdater((c) => c + 1);
    setUpdater((c) => c + 1);
    setUpdater((c) => c + 1);
  };

  const reset = () => {
    setDirect(0);
    setUpdater(0);
    // LEARN: two setters, one re-render. React batches every update triggered
    // inside the same event into a single pass — it does not re-render once
    // per setState call. Watch the render badge move by one, not two.
  };

  return (
    <div className="space-y-4">
      <RenderHighlight count={renders} label="BatchingDemo">
        <div className="grid gap-4 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2">
          <div className="space-y-3">
            <div>
              <h4 className="font-mono text-sm font-semibold text-pitfall">setDirect(direct + 1)</h4>
              <p className="mt-0.5 text-xs text-muted">Called three times per click</p>
            </div>
            <p key={direct} className="font-mono text-5xl font-semibold tabular-nums text-text">
              {direct}
            </p>
            <button
              type="button"
              onClick={bumpDirect}
              className="w-full rounded-lg border border-pitfall/40 bg-pitfall-soft px-3 py-2 text-sm font-medium text-pitfall hover:border-pitfall focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pitfall"
            >
              +1 three times
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="font-mono text-sm font-semibold text-learn">
                setUpdater(c =&gt; c + 1)
              </h4>
              <p className="mt-0.5 text-xs text-muted">Called three times per click</p>
            </div>
            <p key={updater} className="font-mono text-5xl font-semibold tabular-nums text-text">
              {updater}
            </p>
            <button
              type="button"
              onClick={bumpUpdater}
              className="w-full rounded-lg border border-learn/40 bg-learn-soft px-3 py-2 text-sm font-medium text-learn hover:border-learn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-learn"
            >
              +1 three times
            </button>
          </div>
        </div>
      </RenderHighlight>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Reset both
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <CodeBlock code={BATCHING_DIRECT} filename="the trap" />
        <CodeBlock code={BATCHING_UPDATER} filename="the fix" />
      </div>

      <StateTracker
        name="{ direct, updater }"
        value={{ direct, updater }}
        hint="Both buttons run three setter calls. Only the right-hand one moves by three."
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="State is a snapshot of one render">
          Inside a single render, <code className="font-mono text-xs">direct</code> is an ordinary
          const. Calling the setter schedules the next render; it does not reassign the variable you
          are currently looking at.
        </Callout>

        <Callout variant="learn" title="Batching is one re-render, not three">
          Both handlers call a setter three times and the render badge moves once. React collects
          every update in an event and applies them together — which is why the render count is not
          a count of setState calls.
        </Callout>
      </div>

      <Callout variant="exercise" title="Make the trap disappear">
        Open <code className="font-mono text-xs">BatchingDemo.tsx</code> and change{' '}
        <code className="font-mono text-xs">bumpDirect</code> to use{' '}
        <code className="font-mono text-xs">setDirect(c =&gt; c + 1)</code>. Both sides now move by
        three. Rule of thumb: if the new state is computed from the old state, use the updater form.
      </Callout>
    </div>
  );
}
