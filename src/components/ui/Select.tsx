import { useId } from 'react';

/**
 * Select — a controlled dropdown, generically typed.
 *
 * CONCEPT: `<T extends string>` is a generic. Used with a union type like
 * CardTheme, `onChange` hands back exactly 'indigo' | 'emerald' | 'amber' |
 * 'rose' — not a loose `string`. That is what keeps an invalid theme from
 * reaching DemoCard in the first place.
 *
 * PITFALL: in plain HTML you mark the chosen option with `selected`. In React
 * you never do — you set `value` on the <select> itself and let React sync it.
 */

interface SelectProps<T extends string> {
  value: T;
  onChange: (next: T) => void;
  options: readonly { value: T; label: string }[];
  label: string;
}

export function Select<T extends string>({ value, onChange, options, label }: SelectProps<T>) {
  const id = useId();

  return (
    <select
      id={id}
      value={value}
      aria-label={label}
      // The `as T` is a deliberate assertion: the DOM only knows about
      // strings, so we tell TypeScript this string is one of our union
      // members. It is safe because every option came from `options`.
      onChange={(e) => onChange(e.target.value as T)}
      className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
    >
      {options.map((opt) => (
        // LEARN: `key` lets React match elements between renders so it can
        // reuse DOM nodes instead of rebuilding the list. Use a stable id —
        // the array index breaks the moment the list reorders.
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
