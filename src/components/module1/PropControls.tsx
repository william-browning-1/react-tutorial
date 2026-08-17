import type { CardTheme, DemoCardProps } from '@/types';
import { ControlRow } from '@/components/ui/ControlRow';
import { TextInput } from '@/components/ui/TextInput';
import { Select } from '@/components/ui/Select';
import { Slider } from '@/components/ui/Slider';
import { Toggle } from '@/components/ui/Toggle';

/**
 * PropControls — the inputs that drive DemoCard.
 *
 * CONCEPT: this component owns no state either. It receives the current values
 * and an `onChange` callback, exactly like the individual inputs do. The state
 * lives one level up in PropsPlayground, which is the *only* place it can
 * live if the card, the table, and the code panels all have to agree on it.
 *
 * That move has a name: "lifting state up". When two siblings need the same
 * value, it belongs in their closest common parent.
 */

const THEME_OPTIONS = [
  { value: 'indigo', label: 'indigo' },
  { value: 'emerald', label: 'emerald' },
  { value: 'amber', label: 'amber' },
  { value: 'rose', label: 'rose' },
] as const satisfies readonly { value: CardTheme; label: string }[];

interface PropControlsProps {
  /** Everything except children, which the playground supplies itself. */
  values: Omit<DemoCardProps, 'children'>;
  /**
   * LEARN: this signature is a generic constraint doing real work. `K` is
   * locked to a key of the props object, and the `value` must match that
   * key's type — so onChange('elevation', 'big') is a compile error, not a
   * runtime surprise. One callback safely replaces six.
   */
  onChange: <K extends keyof Omit<DemoCardProps, 'children'>>(
    key: K,
    value: Omit<DemoCardProps, 'children'>[K],
  ) => void;
}

export function PropControls({ values, onChange }: PropControlsProps) {
  return (
    <div className="divide-y divide-border">
      <ControlRow
        label="title"
        value={`"${values.title}"`}
        hint="A string prop. In JSX, plain quotes are enough — no braces needed."
      >
        <TextInput
          label="Card title"
          value={values.title}
          onChange={(next) => onChange('title', next)}
          placeholder="Give the card a title"
          maxLength={40}
        />
      </ControlRow>

      <ControlRow
        label="theme"
        value={`"${values.theme}"`}
        hint="Typed as a union, so only these four strings are valid."
      >
        <Select
          label="Card theme"
          value={values.theme}
          options={THEME_OPTIONS}
          onChange={(next) => onChange('theme', next)}
        />
      </ControlRow>

      <ControlRow
        label="elevation"
        value={`{${values.elevation}}`}
        hint="A number, so it needs braces. elevation='2' would pass a string."
      >
        <Slider
          label="Card elevation"
          value={values.elevation}
          onChange={(next) => onChange('elevation', next)}
          min={0}
          max={3}
        />
      </ControlRow>

      <ControlRow
        label="isPinned"
        value={values.isPinned ? '(shorthand)' : '{false}'}
        hint="Watch the JSX tab: true collapses to bare `isPinned`, false does not."
      >
        <Toggle
          label="Pin the card"
          checked={values.isPinned}
          onChange={(next) => onChange('isPinned', next)}
        />
      </ControlRow>

      <ControlRow
        label="showFooter"
        value={`{${values.showFooter}}`}
        hint="Conditional rendering: false removes the element from the DOM entirely."
      >
        <Toggle
          label="Show the card footer"
          checked={values.showFooter}
          onChange={(next) => onChange('showFooter', next)}
        />
      </ControlRow>

      <ControlRow
        label="badgeCount"
        value={values.badgeCount === undefined ? 'undefined' : `{${values.badgeCount}}`}
        hint="Optional. Set it to 0 — the badge still shows, because 0 is a real value."
      >
        <div className="flex items-center gap-3">
          <Toggle
            label="Pass a badgeCount prop"
            checked={values.badgeCount !== undefined}
            // Flipping this off passes undefined, which makes the prop vanish
            // from the generated JSX — the clearest way to show what "optional"
            // means at the call site.
            onChange={(on) => onChange('badgeCount', on ? 3 : undefined)}
          />
          {values.badgeCount !== undefined && (
            <div className="flex-1">
              <Slider
                label="Badge count"
                value={values.badgeCount}
                onChange={(next) => onChange('badgeCount', next)}
                min={0}
                max={9}
              />
            </div>
          )}
        </div>
      </ControlRow>
    </div>
  );
}
