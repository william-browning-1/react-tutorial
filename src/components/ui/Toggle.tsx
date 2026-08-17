import { useId } from 'react';
import { cn } from '@/utils/cn';

/**
 * Toggle — an accessible on/off switch.
 *
 * CONCEPT: a *controlled* component. It holds no state of its own. The parent
 * owns `checked` and hands down an `onChange` to ask for a change. The switch
 * only renders what it is told and reports what the user did.
 *
 * This is the single most important pattern in React forms, and Module 2 takes
 * it apart properly. The short version: data flows down, events flow up.
 */

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Accessible name. Visually hidden — ControlRow already shows a label. */
  label: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  // LEARN: useId generates an id that is stable across renders and unique per
  // component instance. Never use Math.random() for this — it would produce a
  // different id on the server than the client, and break label association.
  const id = useId();

  return (
    <div className="flex items-center gap-2.5">
      {/* A real <button> with role="switch" rather than a styled <div>. It gets
          keyboard focus, Space/Enter activation, and screen-reader semantics
          for free — all things a div would need hand-written and usually
          does not get. */}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          checked ? 'bg-accent' : 'bg-border-strong',
        )}
      >
        {/* `left-0.5` anchors the knob; the transform slides it. Without an
            explicit `left`, an absolutely positioned element falls back to its
            static position, which is not where you want it.
            Both offsets use whole steps of the spacing scale on purpose —
            Tailwind only emits classes it can find in the source, and a
            half-step like `translate-x-5.5` silently produces no transform
            at all rather than an error. */}
        <span
          className={cn(
            'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0',
          )}
        />
      </button>
      <span className="font-mono text-xs text-muted">{checked ? 'true' : 'false'}</span>
    </div>
  );
}
