import { useId } from 'react';

/**
 * TextInput — a controlled text field.
 *
 * CONCEPT: "controlled" means React state is the single source of truth for
 * what is in the box. The user types, onChange fires, state updates, and the
 * component re-renders with the new value. The DOM never holds a value React
 * does not know about.
 *
 * PITFALL: passing `value={undefined}` makes the input *uncontrolled*, and
 * later passing a real string flips it to controlled — React warns loudly
 * about this. Always initialise text state to '' rather than undefined.
 */

interface TextInputProps {
  value: string;
  onChange: (next: string) => void;
  label: string;
  placeholder?: string;
  maxLength?: number;
}

export function TextInput({ value, onChange, label, placeholder, maxLength }: TextInputProps) {
  const id = useId();

  return (
    <input
      id={id}
      type="text"
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      aria-label={label}
      // EXERCISE: replace this with `onChange={() => {}}`. The field becomes
      // completely unresponsive — proof that the input is only showing you
      // state, and typing alone changes nothing until state changes.
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-sm text-text placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
    />
  );
}
