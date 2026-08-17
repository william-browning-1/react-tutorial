import { useMemo, useState } from 'react';
import { Check, RefreshCw, X } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useChangedKeys } from '@/hooks/useChangedKeys';
import { IDENTITY_TRUTHS } from '@/config/module4Data';
import { cn } from '@/utils/cn';

/**
 * ReferentialEquality — the rule underneath every optimisation in this module.
 *
 * CONCEPT: JavaScript compares primitives by value and everything else by
 * reference. Two object literals with identical contents are different values,
 * because they are different objects.
 *
 * React leans on this constantly. Dependency arrays, React.memo's shallow
 * compare and the useState bail-out all use `Object.is`. Once you can predict
 * which values survive a render with their identity intact, every "why did
 * this re-render" question answers itself.
 *
 * The table below re-evaluates on each render and reports, for each value,
 * whether it is still the same one as last time.
 */

interface Row {
  key: string;
  expression: string;
  note: string;
}

const ROWS: Row[] = [
  { key: 'primitiveString', expression: "'react'", note: 'Primitive — compared by value.' },
  { key: 'primitiveNumber', expression: '42', note: 'Primitive — compared by value.' },
  { key: 'objectLiteral', expression: "{ theme: 'dark' }", note: 'New object every render.' },
  { key: 'arrayLiteral', expression: '[1, 2, 3]', note: 'New array every render.' },
  { key: 'arrowFn', expression: '() => {}', note: 'New function every render.' },
  { key: 'memoObject', expression: "useMemo(() => ({ … }), [])", note: 'Stabilised by useMemo.' },
];

export function ReferentialEquality() {
  const [renderTick, setRenderTick] = useState(0);

  // Recreated on every render — these are the offenders.
  const objectLiteral = { theme: 'dark' };
  const arrayLiteral = [1, 2, 3];
  const arrowFn = () => {};

  // Stabilised: same reference until the (empty) deps change, i.e. for ever.
  const memoObject = useMemo(() => ({ theme: 'dark' }), []);

  const { changed, isFirstRender } = useChangedKeys({
    primitiveString: 'react',
    primitiveNumber: 42,
    objectLiteral,
    arrayLiteral,
    arrowFn,
    memoObject,
  });

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Re-render this component and see which values kept their identity.
          </p>
          <button
            type="button"
            onClick={() => setRenderTick((t) => t + 1)}
            className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Re-render ({renderTick})
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">Value in render body</th>
                <th scope="col" className="py-2 pr-3 font-medium">Same as last render?</th>
                <th scope="col" className="py-2 font-medium">Why</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => {
                const kept = !changed.includes(row.key);

                return (
                  <tr key={row.key} className="border-b border-border/60 last:border-0">
                    <td className="py-2 pr-3">
                      <code className="font-mono text-xs text-text">{row.expression}</code>
                    </td>
                    <td className="py-2 pr-3">
                      {isFirstRender ? (
                        <span className="text-xs text-muted">—</span>
                      ) : (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 text-xs font-medium',
                            kept ? 'text-learn' : 'text-pitfall',
                          )}
                        >
                          {kept ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {kept ? 'same' : 'new'}
                        </span>
                      )}
                    </td>
                    <td className="py-2 text-xs text-muted">{row.note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <CodeBlock code={IDENTITY_TRUTHS} filename="identity, from first principles" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="This is why dependency arrays misbehave">
          Put an object literal in a dependency array and the effect runs every render, because the
          dependency is a new object each time. The fix is never “add more dependencies” — it is to
          stabilise the value, or to depend on the primitive fields inside it.
        </Callout>

        <Callout variant="pitfall" title="Object.is is not ===">
          React compares with <code className="font-mono text-xs">Object.is</code>, which differs
          from <code className="font-mono text-xs">===</code> in exactly two places:{' '}
          <code className="font-mono text-xs">Object.is(NaN, NaN)</code> is true, and{' '}
          <code className="font-mono text-xs">Object.is(0, -0)</code> is false. Rare, but it
          explains the occasional baffling re-render.
        </Callout>
      </div>
    </div>
  );
}
