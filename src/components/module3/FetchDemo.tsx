import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, User } from 'lucide-react';
import { EffectTimeline } from './EffectTimeline';
import { useEffectLog } from '@/hooks/useEffectLog';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Toggle } from '@/components/ui/Toggle';
import { ControlRow } from '@/components/ui/ControlRow';
import { DEMO_USERS, FETCH_PATTERN, simulateFetch } from '@/config/module3Data';
import type { DemoUser, FetchStatus } from '@/types';
import { cn } from '@/utils/cn';

/**
 * FetchDemo — data fetching in an effect, including the race condition.
 *
 * CONCEPT: fetching is the textbook side effect. The component renders, the
 * effect fires, a request goes out, and some time later the answer arrives and
 * becomes state. Three states always exist — loading, success, error — and
 * forgetting the third is why so many UIs spin for ever.
 *
 * The subtle part is the race. Click user A (slow) then user B (fast), and the
 * responses arrive out of order: B lands, then A overwrites it. The UI now
 * shows A's data while the selection says B.
 *
 * The fix is the cleanup function. React tears down the previous effect before
 * running the new one, so the old request's `ignore` flag flips to true and its
 * response is discarded. Toggle the guard off below to watch the bug happen.
 */

const STATUS_STYLES: Record<FetchStatus, string> = {
  idle: 'text-muted',
  loading: 'text-accent',
  success: 'text-learn',
  error: 'text-pitfall',
};

export function FetchDemo() {
  const [userId, setUserId] = useState(DEMO_USERS[0].id);
  const [guardEnabled, setGuardEnabled] = useState(true);
  const [status, setStatus] = useState<FetchStatus>('idle');
  const [user, setUser] = useState<DemoUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { events, log, clear } = useEffectLog(14);

  useEffect(() => {
    /**
     * LEARN: `ignore` is a plain local variable, created fresh every time this
     * effect runs. The cleanup below closes over *this* run's copy, so setting
     * it to true only ever discards this particular request — not the next one.
     * A ref would be shared across runs and get this wrong.
     */
    let ignore = false;

    setStatus('loading');
    setError(null);
    log('update', 'effect ran — requesting user', `id = ${userId}`);

    simulateFetch(userId).then(
      (data) => {
        if (ignore && guardEnabled) {
          log('info', 'stale response discarded', `id = ${data.id}`);
          return;
        }
        setUser(data);
        setStatus('success');
        log(
          ignore ? 'info' : 'update',
          ignore ? 'STALE response applied (guard off)' : 'response applied',
          `id = ${data.id}`,
        );
      },
      (err: Error) => {
        if (ignore && guardEnabled) return;
        setError(err.message);
        setStatus('error');
        log('update', 'request failed', err.message);
      },
    );

    // PITFALL: without this cleanup, every in-flight request eventually calls
    // setState — including requests belonging to a selection the user has
    // already moved on from, and requests belonging to an unmounted component.
    return () => {
      ignore = true;
      log('cleanup', 'cleanup — previous request abandoned', `id = ${userId}`);
    };

    // EXERCISE: in a real app prefer AbortController — it also stops the
    // network work rather than just ignoring the answer:
    //   const controller = new AbortController();
    //   fetch(url, { signal: controller.signal })
    //   return () => controller.abort();
  }, [userId, guardEnabled, log]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Select a user
            </h4>
            <p className="mt-1 text-xs text-muted">
              Each record has a different simulated latency. Pick the slow one, then immediately
              pick a fast one.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUserId(u.id)}
                className={cn(
                  'rounded-lg border px-3 py-2 text-left text-sm transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                  userId === u.id
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border text-muted hover:border-accent hover:text-text',
                )}
              >
                <span className="block font-medium">{u.name}</span>
                <span className="block font-mono text-xs opacity-70">
                  {u.latencyMs === -1 ? 'always fails' : `${u.latencyMs}ms`}
                </span>
              </button>
            ))}
          </div>

          <ControlRow
            label="race guard"
            value={guardEnabled ? 'enabled' : 'DISABLED'}
            hint="Turn this off, then click a slow user followed by a fast one."
          >
            <Toggle
              label="Discard stale responses"
              checked={guardEnabled}
              onChange={setGuardEnabled}
            />
          </ControlRow>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2">
            <span className={cn('text-xs font-semibold uppercase tracking-wide', STATUS_STYLES[status])}>
              {status}
            </span>
            {status === 'loading' && (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" aria-hidden="true" />
            )}
            {status === 'success' && (
              <CheckCircle2 className="h-3.5 w-3.5 text-learn" aria-hidden="true" />
            )}
            {status === 'error' && (
              <AlertCircle className="h-3.5 w-3.5 text-pitfall" aria-hidden="true" />
            )}
          </div>

          {/* Every branch is handled. A UI that only renders the success case
              is a UI that spins for ever the first time the network misbehaves. */}
          {status === 'loading' && (
            <p className="mt-3 text-sm text-muted">Waiting for the response…</p>
          )}

          {status === 'error' && (
            <div className="mt-3">
              <p className="text-sm font-medium text-pitfall">Request failed</p>
              <p className="mt-1 font-mono text-xs text-muted">{error}</p>
            </div>
          )}

          {status === 'success' && user && (
            <div className="mt-3 flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
                <User className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-text">{user.name}</p>
                <p className="text-xs text-muted">{user.role}</p>
                <p className="mt-1 font-mono text-xs text-muted">id = {user.id}</p>
              </div>
            </div>
          )}

          {/* The tell-tale for the race: what is selected vs what is shown. */}
          {status === 'success' && user && user.id !== userId && (
            <p className="mt-3 rounded-md border border-pitfall/40 bg-pitfall-soft px-2.5 py-2 text-xs font-medium text-pitfall">
              Mismatch: you selected id {userId} but the card shows id {user.id}. A stale response
              won the race.
            </p>
          )}
        </div>
      </div>

      <EffectTimeline
        events={events}
        onClear={clear}
        emptyHint="Pick a user to fire the effect."
      />

      <CodeBlock code={FETCH_PATTERN} filename="the ignore-flag pattern" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="Cleanup is what makes async safe">
          Switching users runs the cleanup for the previous request before starting the new one.
          The abandoned request still finishes — you cannot un-send it — but its result is thrown
          away instead of overwriting fresher data.
        </Callout>

        <Callout variant="pitfall" title="Three states, not one">
          <code className="font-mono text-xs">loading</code>,{' '}
          <code className="font-mono text-xs">success</code> and{' '}
          <code className="font-mono text-xs">error</code> all need a branch. Select “Priya” — that
          record always rejects — and check the error path renders something useful.
        </Callout>
      </div>

      <Callout variant="exercise" title="Cause the bug on purpose">
        Turn the race guard off, click <strong>Ada</strong> (900ms) and then immediately{' '}
        <strong>Grace</strong> (150ms). Grace appears, then Ada overwrites her a moment later and
        the mismatch warning appears. Turn the guard back on and the same sequence stays correct.
      </Callout>
    </div>
  );
}
