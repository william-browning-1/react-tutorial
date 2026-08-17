import { useState } from 'react';
import { Check } from 'lucide-react';
import { StateTracker } from './StateTracker';
import { ControlRow } from '@/components/ui/ControlRow';
import { TextInput } from '@/components/ui/TextInput';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { Callout } from '@/components/ui/Callout';
import { RenderHighlight } from '@/components/ui/RenderHighlight';
import { useRenderCount } from '@/hooks/useRenderCount';
import type { SignupForm } from '@/types';

/**
 * ControlledForm — one state object driving a whole form.
 *
 * CONCEPT: a controlled input is one where React state is the single source of
 * truth. The input's `value` comes from state, and every keystroke fires
 * `onChange` to request a state update. The DOM never holds a value React does
 * not know about, which is what makes validation, resetting and conditional
 * fields straightforward.
 *
 * `value` and `onChange` always travel together. `value` without `onChange`
 * gives you a field that displays state and ignores typing — React warns about
 * exactly this.
 */

const ROLE_OPTIONS = [
  { value: 'learner', label: 'Learner' },
  { value: 'engineer', label: 'Engineer' },
  { value: 'teacher', label: 'Teacher' },
] as const;

const INITIAL_FORM: SignupForm = {
  name: '',
  email: '',
  role: 'learner',
  subscribed: false,
};

export function ControlledForm() {
  // LEARN: one object instead of four useState calls. Both are valid. Group
  // fields that change together and are submitted together; split state that
  // updates independently, so an unrelated change does not re-render everything
  // that reads the object.
  const [form, setForm] = useState<SignupForm>(INITIAL_FORM);
  const [submitted, setSubmitted] = useState<SignupForm | null>(null);
  const renders = useRenderCount();

  /**
   * PITFALL: this builds a NEW object with the spread. Writing
   * `form.name = next; setForm(form)` would mutate the existing object and
   * pass React the same reference it already has — React compares by identity,
   * sees no change, and skips the re-render. Your data would be updated and
   * your screen would not.
   *
   * LEARN: `[key]: value` is a computed property name — the key comes from the
   * variable, which is what lets one function update any field.
   */
  const updateField = <K extends keyof SignupForm>(key: K, value: SignupForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSubmitted(null);
  };

  const isValid = form.name.trim() !== '' && form.email.includes('@');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <RenderHighlight count={renders} label="ControlledForm" className="self-start">
        <form
          className="rounded-xl border border-border bg-surface p-4"
          onSubmit={(e) => {
            // Without preventDefault the browser does a full page navigation
            // and the whole React app reloads from scratch.
            e.preventDefault();
            setSubmitted(form);
          }}
        >
          <div className="divide-y divide-border">
            <ControlRow label="name" value={`"${form.name}"`}>
              <TextInput
                label="Your name"
                value={form.name}
                onChange={(next) => updateField('name', next)}
                placeholder="Ada Lovelace"
                maxLength={40}
              />
            </ControlRow>

            <ControlRow
              label="email"
              value={`"${form.email}"`}
              hint="Validity is derived during render — it is not its own state."
            >
              <TextInput
                label="Your email"
                value={form.email}
                onChange={(next) => updateField('email', next)}
                placeholder="ada@example.com"
                maxLength={60}
              />
            </ControlRow>

            <ControlRow label="role" value={`"${form.role}"`}>
              <Select
                label="Your role"
                value={form.role}
                options={ROLE_OPTIONS}
                onChange={(next) => updateField('role', next)}
              />
            </ControlRow>

            <ControlRow label="subscribed" value={`{${form.subscribed}}`}>
              <Toggle
                label="Subscribe to updates"
                checked={form.subscribed}
                onChange={(next) => updateField('subscribed', next)}
              />
            </ControlRow>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <button
              type="submit"
              disabled={!isValid}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Submit
            </button>
            <button
              type="button"
              // Resetting is just setting state back to the initial object —
              // no DOM manipulation, no form.reset(), no refs.
              onClick={() => {
                setForm(INITIAL_FORM);
                setSubmitted(null);
              }}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Reset
            </button>

            {submitted && (
              <span className="flex items-center gap-1.5 text-sm font-medium text-learn">
                <Check className="h-4 w-4" aria-hidden="true" />
                Submitted
              </span>
            )}
          </div>
        </form>
      </RenderHighlight>

      <div className="space-y-4">
        <StateTracker
          name="form"
          value={form}
          hint="Every keystroke is a state update and a re-render. Watch the badge climb as you type."
        />

        <StateTracker
          name="submitted"
          value={submitted}
          hint="null until you submit — and back to null the moment you edit a field again."
        />

        <Callout variant="learn" title="Derived values are not state">
          <code className="font-mono text-xs">isValid</code> is computed during render from{' '}
          <code className="font-mono text-xs">form</code>. Storing it in its own{' '}
          <code className="font-mono text-xs">useState</code> would mean keeping two things in sync
          for ever. If you can calculate it, calculate it.
        </Callout>

        <Callout variant="pitfall" title="Spread, never mutate">
          <code className="font-mono text-xs">form.name = next</code> updates the object but keeps
          the same reference, so React sees nothing to do and never repaints. The screen and the
          data silently disagree.
        </Callout>

        <Callout variant="exercise" title="Break the controlled contract">
          In <code className="font-mono text-xs">ControlledForm.tsx</code>, change the name field's{' '}
          <code className="font-mono text-xs">onChange</code> to{' '}
          <code className="font-mono text-xs">{'() => {}'}</code>. The field goes completely dead —
          proof that what you see is state being rendered, not the browser remembering your typing.
        </Callout>
      </div>
    </div>
  );
}
