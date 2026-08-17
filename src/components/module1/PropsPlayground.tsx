import { useState } from 'react';
import type { DemoCardProps } from '@/types';
import { DemoCard } from './DemoCard';
import { PropControls } from './PropControls';
import { PropsTable } from './PropsTable';
import { JsxCompiledView } from './JsxCompiledView';
import { PLAYGROUND_CHILD } from '@/config/module1Data';
import { Panel } from '@/components/ui/Panel';
import { Callout } from '@/components/ui/Callout';

/**
 * PropsPlayground — owns the demo state and hands it to everyone who needs it.
 *
 * CONCEPT: state lives here, at the closest common parent of every component
 * that depends on it. The card renders it, the controls edit it, the table
 * lists it, and the code panels print it — four consumers, one source of
 * truth. Push the state down into any one of them and the other three go
 * stale.
 *
 * This is the shape of most real React apps: a handful of stateful components
 * near the top, and a large number of pure ones underneath.
 */

/** Where the playground starts. Extracted so the reset button can reuse it. */
const INITIAL: Omit<DemoCardProps, 'children'> = {
  title: 'Deploy checklist',
  theme: 'indigo',
  elevation: 2,
  isPinned: true,
  showFooter: true,
  badgeCount: 3,
};

export function PropsPlayground() {
  const [values, setValues] = useState(INITIAL);

  /**
   * LEARN: this creates a NEW object rather than mutating the old one.
   * `values.title = next` would change the data but never re-render — React
   * decides whether to re-render by comparing object identity, and a mutated
   * object is still the same object. Always spread, never mutate.
   */
  const updateProp = <K extends keyof typeof INITIAL>(key: K, value: (typeof INITIAL)[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  // EXERCISE: replace the body above with `values[key] = value; setValues(values);`
  // The controls will appear completely dead. That is object identity deciding
  // your fate — same reference in, no re-render out.

  return (
    <div className="space-y-6">
      <Panel
        step={1}
        title="Live props playground"
        description="Change a prop on the left; everything on the right is derived from it."
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              Parent state
            </h3>
            <PropControls values={values} onChange={updateProp} />
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              Rendered child
            </h3>
            {/* Every attribute below is a prop. The card is a pure function of
                exactly these values plus its children. */}
            <DemoCard
              title={values.title}
              theme={values.theme}
              elevation={values.elevation}
              isPinned={values.isPinned}
              showFooter={values.showFooter}
              badgeCount={values.badgeCount}
            >
              <p>Ship it before Friday.</p>
            </DemoCard>

            <Callout variant="learn" title="One direction only" className="mt-4">
              The card cannot change its own props. It re-renders because the parent's state
              changed and handed it new values — data flows down, and nothing flows back up
              except through a callback.
            </Callout>
          </div>
        </div>
      </Panel>

      <Panel
        step={2}
        title="Every prop, live"
        description="Rows flash when their value changes. The type column is the real interface."
      >
        <PropsTable values={values} childrenSummary={PLAYGROUND_CHILD} />
      </Panel>

      <Panel
        step={3}
        title="Raw JSX vs. compiled output"
        description="The same element written two ways — both generated from the state above."
      >
        <JsxCompiledView values={values} />
      </Panel>
    </div>
  );
}
