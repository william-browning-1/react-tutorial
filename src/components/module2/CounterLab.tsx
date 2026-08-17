import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Counter } from './Counter';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { COUNTER_SOURCE } from '@/config/module2Data';

/**
 * CounterLab — three counters proving state is per-instance.
 *
 * CONCEPT: all three cards below are the same component. Click one and only
 * that card's number and render badge move. React keeps a separate state slot
 * for every mounted element, keyed by its position in the tree.
 *
 * The "remount all" button demonstrates the other half of that rule: changing
 * the `key` tells React these are *different* elements, so it throws the old
 * instances away — and their state with them.
 */
export function CounterLab() {
  // Bumping this changes the key on every Counter, forcing a fresh instance.
  const [generation, setGeneration] = useState(0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Same component, three instances. Only the one you click re-renders.
        </p>
        <button
          type="button"
          onClick={() => setGeneration((g) => g + 1)}
          className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Remount all (new keys)
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        {/* LEARN: `key` includes `generation`, so pressing the button above
            gives every Counter a key it has never seen. React cannot match
            them to the existing instances, so it unmounts all three and mounts
            three new ones — every count resets to its `initial`, and every
            render badge restarts at 1.

            This is the single clearest demonstration of what `key` means:
            not "an id for the list", but "which instance is this?". */}
        <Counter key={`a-${generation}`} label="Counter A" initial={0} step={1} />
        <Counter key={`b-${generation}`} label="Counter B" initial={10} step={5} />
        <Counter key={`c-${generation}`} label="Counter C" initial={100} step={25} />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="State is per instance, not per component">
          The component is a recipe; each mounted element gets its own copy of the ingredients.
          This is why you can drop a component on the page twice without the two fighting over one
          shared value.
        </Callout>

        <Callout variant="pitfall" title="`initial` seeds state, it does not control it">
          Counter B starts at 10 because <code className="font-mono text-xs">initial</code> is read
          on the first render only. Changing that prop later would not move the number — the state
          already exists. Props named <code className="font-mono text-xs">initialX</code> or{' '}
          <code className="font-mono text-xs">defaultX</code> are signalling exactly this.
        </Callout>
      </div>

      <CodeBlock
        code={COUNTER_SOURCE}
        filename="src/components/module2/Counter.tsx (abridged)"
        caption="Three lines of state. Everything else is presentation."
      />

      <Callout variant="exercise" title="Watch the render badges">
        Click Counter A repeatedly. Its badge climbs; B and C sit still — React only re-renders the
        component whose state changed. Then hit “Remount all” and watch every badge drop back to
        the start. In <code className="font-mono text-xs">npm run dev</code> the badges climb by 2
        per click, not 1 — see the StrictMode note at the bottom of this page.
      </Callout>
    </div>
  );
}
