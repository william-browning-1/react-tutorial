import { useEffect, useState } from 'react';
import { Monitor } from 'lucide-react';
import { EffectTimeline } from './EffectTimeline';
import { useEffectLog } from '@/hooks/useEffectLog';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { RESIZE_PATTERN } from '@/config/module3Data';
import type { EffectEventKind } from '@/types';

/**
 * ResizeListener — subscribing to something outside React, and unsubscribing.
 *
 * CONCEPT: `window` is not part of React. To read it you have to reach outside
 * the render, listen for changes, and copy what you find into state. That
 * round trip — subscribe, sync, unsubscribe — is what effects are actually
 * for. Fetching gets the attention, but subscriptions are the purer example.
 *
 * The cleanup here is not optional bookkeeping. Every mount adds a listener;
 * without the matching removal, navigating between pages a dozen times leaves
 * a dozen listeners running, each holding its component's entire scope alive.
 */

interface ViewportSize {
  width: number;
  height: number;
}

function ViewportReadout({
  log,
}: {
  log: (kind: EffectEventKind, label: string, detail?: string) => void;
}) {
  // LEARN: the initial value is read once, lazily, at mount. Reading `window`
  // directly in the useState call rather than in an effect means the very
  // first paint already has the right number — no flash of "0 x 0".
  const [size, setSize] = useState<ViewportSize>(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));

  useEffect(() => {
    const onResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };

    window.addEventListener('resize', onResize);
    log('mount', 'listener added', "window 'resize'");

    /**
     * PITFALL: the function passed to removeEventListener must be the *same
     * reference* that was added. Writing
     *   addEventListener('resize', () => setSize(...))
     *   removeEventListener('resize', () => setSize(...))
     * removes nothing at all — those are two different function objects, and
     * the browser reports no error. Naming the handler is what makes the pair
     * work.
     */
    return () => {
      window.removeEventListener('resize', onResize);
      log('cleanup', 'listener removed', "window 'resize'");
    };
  }, [log]);

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2 text-muted">
        <Monitor className="h-4 w-4" aria-hidden="true" />
        <span className="text-xs font-semibold uppercase tracking-wide">Live viewport</span>
      </div>
      <p key={`${size.width}x${size.height}`} className="mt-2 font-mono text-3xl font-semibold tabular-nums text-text">
        {size.width}
        <span className="mx-1 text-muted">×</span>
        {size.height}
      </p>
      <p className="mt-1 text-xs text-muted">Drag the window edge, or open devtools, to update.</p>
    </div>
  );
}

export function ResizeListener() {
  const [mounted, setMounted] = useState(true);
  const { events, log, clear } = useEffectLog(10);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          {mounted ? (
            <ViewportReadout log={log} />
          ) : (
            <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
              Unmounted — the listener has been removed.
            </div>
          )}

          <button
            type="button"
            onClick={() => setMounted((m) => !m)}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {mounted ? 'Unmount the listener' : 'Mount the listener'}
          </button>
        </div>

        <EffectTimeline
          events={events}
          onClear={clear}
          emptyHint="Mount and unmount to see subscribe/unsubscribe pair up."
        />
      </div>

      <CodeBlock code={RESIZE_PATTERN} filename="subscribe / unsubscribe" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="Every subscribe needs its unsubscribe">
          Mount and unmount a few times. Each “listener added” is followed by exactly one “listener
          removed”. If those two ever stop pairing up, you have a leak.
        </Callout>

        <Callout variant="pitfall" title="Same function reference, or nothing happens">
          <code className="font-mono text-xs">removeEventListener</code> matches on identity. Two
          identical-looking arrow functions are different objects, so the removal silently does
          nothing — no error, no warning, just a listener that never goes away.
        </Callout>
      </div>
    </div>
  );
}
