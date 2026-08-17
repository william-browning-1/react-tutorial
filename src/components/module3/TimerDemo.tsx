import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw, Timer, Trash2 } from 'lucide-react';
import { EffectTimeline } from './EffectTimeline';
import { useEffectLog } from '@/hooks/useEffectLog';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Toggle } from '@/components/ui/Toggle';
import { ControlRow } from '@/components/ui/ControlRow';
import { TIMER_PATTERN } from '@/config/module3Data';
import type { EffectEventKind } from '@/types';
import { cn } from '@/utils/cn';

/**
 * TimerDemo — the leak you can actually see.
 *
 * CONCEPT: `setInterval` keeps running until something clears it. It does not
 * care that the component that started it has been unmounted, and React will
 * not clean it up for you — that is precisely what the cleanup function is
 * for.
 *
 * The trouble with teaching this is that a leaked interval is invisible: it
 * calls setState on a component nobody can see, and nothing appears on screen.
 * So this demo routes every tick through a module-level counter that the
 * *parent* displays. Leak a few intervals and the tick rate visibly climbs —
 * two intervals means twice the ticks per second.
 */

/* Module scope: shared by every Ticker instance, alive or unmounted. */
let globalTicks = 0;
/** Ids of intervals nobody is going to clear. Kept so the demo can recover. */
const leakedIds: number[] = [];

const TICK_MS = 500;

interface TickerProps {
  cleanupEnabled: boolean;
  log: (kind: EffectEventKind, label: string, detail?: string) => void;
}

function Ticker({ cleanupEnabled, log }: TickerProps) {
  useEffect(() => {
    const id = window.setInterval(() => {
      globalTicks += 1;
    }, TICK_MS);

    log('mount', 'interval started', `every ${TICK_MS}ms`);

    if (!cleanupEnabled) {
      /**
       * PITFALL: returning nothing means React has no way to stop this. The
       * interval outlives the component for the rest of the page's life.
       *
       * We stash the id so the "stop all leaks" button can rescue the page —
       * a real leak has no such escape hatch, because nothing kept the id.
       */
      leakedIds.push(id);
      log('info', 'no cleanup returned — this interval will leak', `id ${id}`);
      return;
    }

    return () => {
      window.clearInterval(id);
      log('cleanup', 'interval cleared', `id ${id}`);
    };
  }, [cleanupEnabled, log]);

  return null;
}

export function TimerDemo() {
  const [cleanupEnabled, setCleanupEnabled] = useState(true);
  const [generation, setGeneration] = useState(0);
  const [mounted, setMounted] = useState(true);
  const [ticks, setTicks] = useState(0);
  const [rate, setRate] = useState(0);
  const [leakCount, setLeakCount] = useState(0);
  const { events, log, clear } = useEffectLog(12);

  // The observer. This one always cleans up after itself — it is the honest
  // counterpart to the Ticker above, and it is what makes the leak visible.
  useEffect(() => {
    let previous = globalTicks;

    const id = window.setInterval(() => {
      const current = globalTicks;
      // Ticks observed in the last second, given a 1000ms sampling window.
      setRate(current - previous);
      setTicks(current);
      // Copy the module-level count into state. Reading a mutable module
      // variable during render would be an impure render; sampling it here
      // and storing it is the honest way to display it.
      setLeakCount(leakedIds.length);
      previous = current;
    }, 1000);

    return () => window.clearInterval(id);
  }, []);

  /**
   * PITFALL (found while building this): an earlier version inferred the
   * number of live intervals from the tick rate — `Math.round(rate / 2)`,
   * since a 500ms interval "should" fire twice a second. It reported 3 while
   * 5 intervals were actually running.
   *
   * The reason is worth knowing: setInterval is not a guarantee. Browsers
   * throttle timers hard in background or hidden tabs — often to once per
   * second, and further still on battery. Never derive a count from elapsed
   * time; count the thing you actually want to count.
   */
  const isLeaking = leakCount > 0;

  const stopLeaks = () => {
    const count = leakedIds.length;
    leakedIds.forEach((id) => window.clearInterval(id));
    leakedIds.length = 0;
    log('cleanup', 'leaked intervals cleared manually', `${count} interval(s)`);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <ControlRow
            label="cleanup"
            value={cleanupEnabled ? 'returned' : 'MISSING'}
            hint="With cleanup off, every remount strands another interval."
          >
            <Toggle
              label="Return a cleanup function"
              checked={cleanupEnabled}
              onChange={setCleanupEnabled}
            />
          </ControlRow>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setGeneration((g) => g + 1)}
              disabled={!mounted}
              className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted hover:border-accent hover:text-accent disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Remount ticker
            </button>

            <button
              type="button"
              onClick={() => setMounted((m) => !m)}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {mounted ? 'Unmount ticker' : 'Mount ticker'}
            </button>

            <button
              type="button"
              onClick={stopLeaks}
              className="flex items-center gap-1.5 rounded-lg border border-pitfall/40 bg-pitfall-soft px-3 py-2 text-sm font-medium text-pitfall hover:border-pitfall focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pitfall"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Stop all leaks
            </button>
          </div>

          {mounted && <Ticker key={generation} cleanupEnabled={cleanupEnabled} log={log} />}
        </div>

        <div
          className={cn(
            'rounded-xl border bg-surface p-4',
            isLeaking ? 'border-pitfall/50' : 'border-border',
          )}
        >
          <div className="flex items-center gap-2 text-muted">
            <Timer className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wide">Tick rate</span>
          </div>

          <p
            key={rate}
            className={cn(
              'mt-2 font-mono text-4xl font-semibold tabular-nums',
              isLeaking ? 'text-pitfall' : 'text-text',
            )}
          >
            {rate}
            <span className="ml-1 text-sm font-normal text-muted">ticks/sec</span>
          </p>

          <p className="mt-1 text-xs text-muted">
            One interval ticks every {TICK_MS}ms · total ticks {ticks}
          </p>

          {isLeaking && (
            <p className="mt-3 flex items-start gap-1.5 rounded-md border border-pitfall/40 bg-pitfall-soft px-2.5 py-2 text-xs font-medium text-pitfall">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {leakCount} leaked interval{leakCount === 1 ? '' : 's'} still running. Nothing will
              ever stop {leakCount === 1 ? 'it' : 'them'}.
            </p>
          )}
        </div>
      </div>

      <EffectTimeline
        events={events}
        onClear={clear}
        emptyHint="Toggle cleanup off, then remount the ticker a few times."
      />

      <CodeBlock code={TIMER_PATTERN} filename="the interval that leaks" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="StrictMode catches this for free">
          With cleanup on, the rate holds steady no matter how often you remount. Turn cleanup off
          and the very first mount leaks two intervals, not one — because StrictMode mounts the
          effect twice in dev. That is the whole point of the double-invoke.
        </Callout>

        <Callout variant="pitfall" title="React does not clean up after you">
          An unmounted component's interval keeps firing. Nothing warns you, the UI looks fine, and
          the page just gets slower. Anything you start in an effect — intervals, timeouts,
          listeners, sockets, observers — you stop in its cleanup.
        </Callout>
      </div>

      <Callout variant="exercise" title="Make the rate climb">
        Turn cleanup off, then press “Remount ticker” four or five times. The leaked-interval count
        climbs with every press and the tick rate climbs with it — each remount strands another
        interval that nothing will ever stop. Press “Stop all leaks”, turn cleanup back on, and
        remount as much as you like: the count stays at zero.
      </Callout>

      <Callout variant="pitfall" title="Timers are approximate, not exact">
        The tick rate above will not always be a tidy multiple. Browsers throttle{' '}
        <code className="font-mono text-xs">setInterval</code> in background or hidden tabs, often
        to once a second. That is why the panel counts the intervals directly instead of inferring
        the number from the rate — never treat elapsed time as a reliable counter.
      </Callout>
    </div>
  );
}
