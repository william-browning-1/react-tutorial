import { highlight } from '@/utils/highlight';
import { cn } from '@/utils/cn';

/**
 * StateTracker — prints the exact value currently held in state.
 *
 * CONCEPT: the biggest early React confusion is not knowing what state
 * actually contains at a given moment. This panel removes the guesswork: it
 * serialises the live value and flashes whenever it changes.
 *
 * LEARN: there is no useState, useEffect or useRef in this file. The flash is
 * driven entirely by `key={code}` — when the serialised state changes, the key
 * changes, React swaps in a fresh element, and the CSS animation restarts. A
 * "detect the change and trigger an animation" effect would be three hooks
 * doing what one key already does.
 *
 * PITFALL: JSON.stringify is a debugging tool, not a state viewer. It silently
 * drops `undefined`, functions and Symbols, and throws on circular references.
 * Fine for the plain data in these demos — but never use it to compare two
 * state values for equality.
 */

interface StateTrackerProps {
  /** The variable name to show, e.g. 'form' or 'count'. */
  name: string;
  /** The live state value. */
  value: unknown;
  /** Short note under the code, e.g. what to watch for. */
  hint?: string;
  className?: string;
}

/** Serialises a value the way it would be written in source. */
function serialise(value: unknown): string {
  if (value === undefined) return 'undefined';
  try {
    // `null, 2` gives readable indentation rather than one long line.
    return JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    // Circular references land here. Better a clear message than a crash.
    return '[unserialisable value]';
  }
}

export function StateTracker({ name, value, hint, className }: StateTrackerProps) {
  const code = `${name} = ${serialise(value)}`;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center gap-2">
        <span key={code} aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">State tracker</h4>
      </div>

      <div
        key={code}
        className="overflow-hidden rounded-lg border border-code-border bg-code-bg animate-flash"
      >
        <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed">
          {/* Safe for the same reason as CodeBlock: highlight() escapes every
              &, < and > and the input is our own state, never raw user HTML. */}
          <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
        </pre>
      </div>

      {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}
