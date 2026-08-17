import { useEffect, useRef, useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { EffectTimeline } from './EffectTimeline';
import { useEffectLog } from '@/hooks/useEffectLog';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { DEPS_COMPARISON } from '@/config/module3Data';
import { cn } from '@/utils/cn';
import type { EffectEventKind } from '@/types';

/**
 * LifecycleLab — the dependency array, demonstrated three ways at once.
 *
 * CONCEPT: the second argument to useEffect answers one question — "since the
 * last render, did anything I depend on change?" Three answers:
 *
 *   useEffect(fn)          no array   → after EVERY render
 *   useEffect(fn, [])      empty      → after the first render only
 *   useEffect(fn, [count]) populated  → when `count` differs from last time
 *
 * PITFALL: the array is not a list of "things that should trigger this". It is
 * a list of "values from the render scope that this effect reads". Omitting a
 * value you read gives you a stale closure — the effect keeps seeing the value
 * from the render where it was created.
 *
 * Note all three probes below are separate components. A dependency array must
 * keep the same length on every render of a given component, so you cannot
 * swap between these modes with a prop — React compares them positionally.
 */

/** Hard cap on the runaway probe, so the page stays usable. See below. */
const RUNAWAY_CAP = 6;

/** The stable logger from useEffectLog. Stable identity is load-bearing here. */
type LogFn = (kind: EffectEventKind, label: string, detail?: string) => void;

/** useEffect(fn) — no dependency array. Runs after every single render. */
function EveryRenderProbe({ log }: { log: LogFn }) {
  const runs = useRef(0);

  useEffect(() => {
    /**
     * PITFALL: this is the infinite loop, live. `log` sets state, state causes
     * a render, and an effect with no dependency array runs after every
     * render — so it logs again, for ever.
     *
     * The counter below stops it at RUNAWAY_CAP. Without that guard this
     * single component would lock up the tab.
     *
     * EXERCISE: raise RUNAWAY_CAP to 500 and watch the timeline flood from a
     * single click. Then put `[]` after the effect body and watch it stop
     * dead. Do not remove the cap entirely unless you enjoy force-quitting
     * browser tabs.
     */
    runs.current += 1;
    if (runs.current <= RUNAWAY_CAP) {
      log('update', 'no deps — ran after a render', `run #${runs.current}`);
    }
  }); // <- deliberately no dependency array

  return <ProbeCard title="useEffect(fn)" subtitle="no array" runs={runs.current} tone="pitfall" />;
}

/** useEffect(fn, []) — runs once on mount, cleans up once on unmount. */
function MountOnlyProbe({ log }: { log: LogFn }) {
  const runs = useRef(0);

  useEffect(() => {
    runs.current += 1;
    log('mount', 'empty deps — ran on mount', `run #${runs.current}`);

    // Returning a function makes it the cleanup. With `[]` deps it runs once,
    // when the component unmounts.
    return () => log('cleanup', 'empty deps — cleaned up on unmount');

    // LEARN: in dev, StrictMode runs this mount → cleanup → mount. Two mount
    // entries and a cleanup between them is correct behaviour, not a bug. It
    // is React checking that your cleanup genuinely undoes your setup.
  }, [log]);

  return <ProbeCard title="useEffect(fn, [])" subtitle="empty array" runs={runs.current} tone="learn" />;
}

/** useEffect(fn, [count]) — runs whenever `count` changes. */
function OnCountProbe({ count, log }: { count: number; log: LogFn }) {
  const runs = useRef(0);

  useEffect(() => {
    runs.current += 1;
    log('update', 'count deps — count changed', `count = ${count}`);

    // Cleanup runs BEFORE the next effect, not after it. Increment the counter
    // and watch the order in the timeline: cleanup(1) then update(2).
    return () => log('cleanup', 'count deps — tearing down', `was ${count}`);
  }, [count, log]);

  return <ProbeCard title="useEffect(fn, [count])" subtitle="[count]" runs={runs.current} tone="accent" />;
}

const TONE_STYLES = {
  pitfall: 'border-pitfall/40 text-pitfall',
  learn: 'border-learn/40 text-learn',
  accent: 'border-accent/40 text-accent',
} as const;

interface ProbeCardProps {
  title: string;
  subtitle: string;
  runs: number;
  tone: keyof typeof TONE_STYLES;
}

function ProbeCard({ title, subtitle, runs, tone }: ProbeCardProps) {
  return (
    <div className={cn('rounded-lg border bg-surface p-3', TONE_STYLES[tone])}>
      <code className="font-mono text-xs font-semibold">{title}</code>
      <p className="mt-0.5 text-[11px] uppercase tracking-wide opacity-70">{subtitle}</p>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-text">{runs}</p>
      <p className="text-[11px] text-muted">effect runs</p>
    </div>
  );
}

export function LifecycleLab() {
  const [count, setCount] = useState(0);
  const [mounted, setMounted] = useState(true);
  const { events, log, clear } = useEffectLog(14);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCount((c) => c + 1)}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          count = {count}
        </button>

        <button
          type="button"
          // Unmounting is what makes cleanup visible. Watch the timeline.
          onClick={() => setMounted((m) => !m)}
          className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {mounted ? 'Unmount probes' : 'Mount probes'}
        </button>

        <button
          type="button"
          onClick={() => {
            setCount(0);
            clear();
          }}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {mounted ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <EveryRenderProbe log={log} />
          <MountOnlyProbe log={log} />
          <OnCountProbe count={count} log={log} />
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-sm text-muted">
          Probes unmounted — check the timeline for their cleanup entries.
        </p>
      )}

      <EffectTimeline
        events={events}
        onClear={clear}
        emptyHint="Press “count” or unmount the probes to see effects fire."
      />

      <CodeBlock code={DEPS_COMPARISON} filename="the three dependency arrays" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="Cleanup runs before the next effect">
          Increment the counter and read the timeline bottom-up: the{' '}
          <code className="font-mono text-xs">[count]</code> probe tears down the previous effect
          first, then runs the new one. React never leaves two versions of the same effect alive at
          once.
        </Callout>

        <Callout variant="pitfall" title="The runaway is real, and capped">
          The left-hand probe has no dependency array and calls setState, which is an infinite
          loop. It stops after {RUNAWAY_CAP} runs only because the code checks a counter. This is
          the most common way a React app hangs.
        </Callout>
      </div>

      <Callout variant="exercise" title="Watch StrictMode do its job">
        In dev, the mount-only probe logs mount → cleanup → mount on load. React is deliberately
        double-invoking the effect to check your cleanup actually undoes your setup. An effect that
        breaks under this is an effect that would leak in production.
      </Callout>
    </div>
  );
}
