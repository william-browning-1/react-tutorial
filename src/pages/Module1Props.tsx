import { PropsPlayground } from '@/components/module1/PropsPlayground';
import { ChildrenVisualizer } from '@/components/module1/ChildrenVisualizer';
import { Panel } from '@/components/ui/Panel';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { DEMO_CARD_SOURCE } from '@/config/module1Data';

/**
 * Module 1 — Components, JSX & Props.
 *
 * CONCEPT: a page component is mostly composition. It owns no state and
 * contains almost no logic; it arranges sections and lets each one do its job.
 * If a page starts filling up with useState calls, that is usually a sign a
 * section wants to become its own component.
 */
export function Module1Props() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-text">Components, JSX & Props</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          A component is a function that takes props and returns JSX. Everything else in React is
          built on that one sentence. Work through the panels below, then open the files in{' '}
          <code className="font-mono text-xs">src/components/module1/</code> — the source is
          annotated with the same lessons.
        </p>
      </div>

      <PropsPlayground />

      <Panel
        step={4}
        title="Children & composition"
        description="The dashed outline marks the region the caller supplied, not DemoCard."
      >
        <ChildrenVisualizer />
      </Panel>

      <Panel
        step={5}
        title="The component you have been driving"
        description="A trimmed version of DemoCard.tsx — the real file is annotated line by line."
      >
        <div className="space-y-4">
          <CodeBlock
            code={DEMO_CARD_SOURCE}
            filename="src/components/module1/DemoCard.tsx (abridged)"
            caption="No useState, no effects. Given the same props it renders the same UI, every time."
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Callout variant="learn" title="Capitalization is not a style choice">
              <code className="font-mono text-xs">&lt;DemoCard /&gt;</code> compiles to a reference
              to the <em>variable</em> DemoCard.{' '}
              <code className="font-mono text-xs">&lt;demoCard /&gt;</code> compiles to the string{' '}
              <code className="font-mono text-xs">"demoCard"</code>, which the browser does not
              recognise — so it renders nothing, silently.
            </Callout>

            <Callout variant="pitfall" title="Props are read-only">
              Mutating a prop inside a component does not change the parent's value and does not
              trigger a re-render. The next render overwrites whatever you assigned. Compute a new
              local value instead.
            </Callout>

            <Callout variant="pitfall" title="&& renders falsy numbers">
              <code className="font-mono text-xs">{'{items.length && <List />}'}</code> prints a
              bare <code className="font-mono text-xs">0</code> on screen when the array is empty.
              Compare explicitly:{' '}
              <code className="font-mono text-xs">{'{items.length > 0 && <List />}'}</code>.
            </Callout>

            <Callout variant="exercise" title="Prove the type system is real">
              In <code className="font-mono text-xs">PropsPlayground.tsx</code>, change{' '}
              <code className="font-mono text-xs">theme={'{values.theme}'}</code> to{' '}
              <code className="font-mono text-xs">theme="purple"</code> and run{' '}
              <code className="font-mono text-xs">npm run build</code>. The union type rejects it
              before the app ever runs.
            </Callout>
          </div>
        </div>
      </Panel>

      <Panel
        step={6}
        title="What you should be able to answer now"
        description="If any of these are shaky, the panel that covers it is worth a second pass."
      >
        <ul className="space-y-2 text-sm leading-relaxed text-muted">
          <li>• Why does a component name have to start with a capital letter?</li>
          <li>
            • What is the difference between <code className="font-mono text-xs">title="2"</code>{' '}
            and <code className="font-mono text-xs">title={'{2}'}</code>?
          </li>
          <li>• Where does the value of `children` come from, and when is it an array?</li>
          <li>• Why can a component never change its own props?</li>
          <li>
            • Why does <code className="font-mono text-xs">{'{count && <Badge />}'}</code> put a 0
            on the page?
          </li>
        </ul>
        <p className="mt-4 text-sm text-muted">
          Next up: <strong className="text-text">Module 2 — State Management</strong>, where the
          component finally gets to change something by itself.
        </p>
      </Panel>
    </div>
  );
}
