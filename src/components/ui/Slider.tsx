import { useId } from 'react';

/**
 * Slider — a controlled range input.
 *
 * PITFALL: every value that comes out of a DOM input event is a **string**,
 * including from type="range" and type="number". Without the Number()
 * conversion below, `elevation` would become "2" and any arithmetic on it
 * would silently produce "21" instead of 3.
 */

interface SliderProps {
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
}

export function Slider({ value, onChange, min, max, step = 1, label }: SliderProps) {
  const id = useId();

  return (
    <input
      id={id}
      type="range"
      // `value` + `onChange` together make this controlled. Pass `value`
      // without `onChange` and React logs a warning and freezes the input.
      value={value}
      min={min}
      max={max}
      step={step}
      aria-label={label}
      // EXERCISE: delete the Number() wrapper and drag the slider. The card
      // still works — but check the "Compiled" tab: elevation becomes "2" with
      // quotes. That is a string sneaking into a number-typed prop at runtime.
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border-strong accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    />
  );
}
