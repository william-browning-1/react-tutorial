import { memo, useCallback, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { ControlRow } from '@/components/ui/ControlRow';
import { Toggle } from '@/components/ui/Toggle';
import { RenderHighlight } from '@/components/ui/RenderHighlight';
import { useRenderCount } from '@/hooks/useRenderCount';
import { useChangedKeys } from '@/hooks/useChangedKeys';
import { MEMO_BREAKS } from '@/config/module4Data';
import type { ChildConfig } from '@/types';
import { cn } from '@/utils/cn';

/**
 * MemoChildLab — why React.memo so often does nothing.
 *
 * CONCEPT: `React.memo` wraps a component and adds one rule — before
 * re-rendering, shallow-compare the new props against the old ones, and skip
 * the render if every prop is identical by `Object.is`.
 *
 * The trap is "identical". A function or object literal written in the
 * parent's render body is a **brand new value every render**, even though the
 * source never changed. So the comparison fails, and memo skips nothing.
 *
 * `useCallback` and `useMemo` exist to fix precisely that: they hand back the
 * same reference until a dependency changes. They are not speed-ups in
 * themselves — they are identity stabilisers that let memo do its job.
 *
 * Both children below receive exactly the same props. The only difference is
 * that one is wrapped in memo.
 */

interface ChildProps {
  label: string;
  /** A function prop — the classic identity offender. */
  onPing: () => void;
  /** An object prop — the other classic offender. */
  config: ChildConfig;
  /** A primitive, for contrast: compares by value, so it is always stable. */
  pings: number;
}

/** The shared body. Rendered twice — once plain, once memoised. */
function ChildBody({ label, onPing, config, pings }: ChildProps) {
  const renders = useRenderCount();

  // This is the "why" half of the render badge: which props lost identity.
  const { changed, isFirstRender } = useChangedKeys({ label, onPing, config, pings });

  return (
    <RenderHighlight count={renders} label={label}>
      <div className="h-full rounded-xl border border-border bg-surface p-3">
        <h4 className="text-sm font-semibold text-text">{label}</h4>

        <button
          type="button"
          onClick={onPing}
          className="mt-2 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          ping ({pings})
        </button>

        <div className="mt-3">
          {/**
           * LEARN: the render number is in the heading on purpose. When memo
           * successfully skips a render, this component's function never runs,
           * so nothing below can update — the panel keeps showing whatever was
           * true the last time it *did* render.
           *
           * That is not a glitch, it is the entire point made visible: compare
           * this number against the parent's badge. When they drift apart, the
           * memo child is frozen and every render in the gap was skipped.
           */}
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            Why render #{renders}
          </p>

          {isFirstRender ? (
            <p className="mt-1 text-xs text-muted">First render — nothing to compare yet.</p>
          ) : changed.length === 0 ? (
            <p className="mt-1 text-xs font-medium text-learn">
              Nothing changed — this render was avoidable.
            </p>
          ) : (
            <ul className="mt-1 space-y-0.5">
              {changed.map((key) => (
                <li key={key} className="font-mono text-xs text-pitfall">
                  {key}{' '}
                  <span className="text-muted">
                    {key === 'onPing' || key === 'config' ? '(new reference)' : '(new value)'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          config = {`{ accent: '${config.accent}', compact: ${config.compact} }`}
        </p>
      </div>
    </RenderHighlight>
  );
}

/**
 * LEARN: memo() is applied at module scope, not inside a component. Calling it
 * during render would create a brand new component type every render, which
 * makes React unmount and remount the whole subtree — strictly worse than not
 * memoising at all.
 */
const MemoChild = memo(ChildBody);

export function MemoChildLab() {
  const [unrelated, setUnrelated] = useState(0);
  const [pings, setPings] = useState(0);
  const [stableCallback, setStableCallback] = useState(false);
  const [stableConfig, setStableConfig] = useState(false);

  const parentRenders = useRenderCount();

  // Unstable: a new function object on every render of this parent.
  const unstableOnPing = () => setPings((p) => p + 1);

  // Stable: the same function object until its dependencies change.
  // The updater form means it depends on nothing, so `[]` is honest here.
  const stableOnPing = useCallback(() => setPings((p) => p + 1), []);

  // Unstable: a new object literal on every render.
  const unstableConfig: ChildConfig = { accent: 'indigo', compact: false };

  // Stable: same object until a dependency changes.
  const stableConfigValue = useMemo<ChildConfig>(() => ({ accent: 'indigo', compact: false }), []);

  const onPing = stableCallback ? stableOnPing : unstableOnPing;
  const config = stableConfig ? stableConfigValue : unstableConfig;

  const bothStable = stableCallback && stableConfig;

  return (
    <div className="space-y-4">
      <RenderHighlight count={parentRenders} label="Parent">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
            <div className="divide-y divide-border">
              <ControlRow
                label="onPing"
                value={stableCallback ? 'useCallback' : 'inline fn'}
                hint="An inline arrow is a new function object every render."
              >
                <Toggle
                  label="Wrap the callback in useCallback"
                  checked={stableCallback}
                  onChange={setStableCallback}
                />
              </ControlRow>

              <ControlRow
                label="config"
                value={stableConfig ? 'useMemo' : 'inline {}'}
                hint="An inline object literal is a new object every render."
              >
                <Toggle
                  label="Wrap the config object in useMemo"
                  checked={stableConfig}
                  onChange={setStableConfig}
                />
              </ControlRow>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setUnrelated((u) => u + 1)}
                  className="w-full rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-sm font-medium text-accent hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Plus className="mr-1 inline h-4 w-4" aria-hidden="true" />
                  Re-render the parent: {unrelated}
                </button>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Nothing about the children changed. Watch which badges move anyway.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <ChildBody label="Plain child" onPing={onPing} config={config} pings={pings} />
              <MemoChild label="Memo child" onPing={onPing} config={config} pings={pings} />
            </div>
          </div>

          <p
            className={cn(
              'mt-4 rounded-md border px-3 py-2 text-xs font-medium',
              bothStable
                ? 'border-learn/40 bg-learn-soft text-learn'
                : 'border-exercise/40 bg-exercise-soft text-exercise',
            )}
          >
            {bothStable
              ? 'Both props are stable — memo can finally skip the re-render. Press the parent button and only the plain child moves.'
              : 'At least one prop is a fresh reference each render, so memo’s shallow compare fails and both children re-render.'}
          </p>
        </div>
      </RenderHighlight>

      <CodeBlock code={MEMO_BREAKS} filename="why memo skips nothing" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="memo compares, it does not remember">
          React.memo has no idea what your props mean. It runs a shallow{' '}
          <code className="font-mono text-xs">Object.is</code> over each one. Give it a new object
          that happens to hold identical data and it has no way to know they are equivalent.
        </Callout>

        <Callout variant="pitfall" title="useCallback without memo is pure cost">
          Stabilising a callback only helps if the child actually skips renders. Passing a
          useCallback into an unmemoised child — like the plain child above — buys you nothing and
          adds a dependency array to maintain.
        </Callout>

        <Callout variant="learn" title="A skipped child freezes mid-sentence">
          Once memo starts working, the memo child's “Why render #N” stops advancing while the
          parent's badge climbs. Its panel keeps showing whatever was true the last time it ran —
          because its function is no longer being called at all. The frozen number <em>is</em> the
          evidence that memo is working.
        </Callout>

        <Callout variant="pitfall" title="Both children still mount twice in dev">
          Badges move in steps of 2 because StrictMode double-invokes every render in development.
          Compare the deltas, not the absolute numbers.
        </Callout>
      </div>

      <Callout variant="exercise" title="Turn the switches one at a time">
        With both off, press the parent button: both children re-render and each lists{' '}
        <code className="font-mono text-xs">onPing</code> and{' '}
        <code className="font-mono text-xs">config</code> as new references. Turn on only
        useCallback — the memo child still re-renders, now blaming{' '}
        <code className="font-mono text-xs">config</code> alone. One unstable prop is enough to
        defeat memo entirely. Turn on both and the memo child finally goes quiet.
      </Callout>
    </div>
  );
}
