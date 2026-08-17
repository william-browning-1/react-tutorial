import { CounterLab } from '@/components/module2/CounterLab';
import { BatchingDemo } from '@/components/module2/BatchingDemo';
import { ControlledForm } from '@/components/module2/ControlledForm';
import { Panel } from '@/components/ui/Panel';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { LAZY_INIT, RECAP_QUESTIONS, RERENDER_RULES } from '@/config/module2Data';

/**
 * Module 2 — State Management.
 *
 * The through-line: props came from outside, state comes from within. A
 * component with state can change what it shows without anyone handing it new
 * values — and every one of those changes is a re-render, which the badges on
 * this page make visible.
 */
export function Module2State() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-text">State Management</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          In Module 1 the card could only display what its parent handed it. State is how a
          component remembers something of its own between renders. Every panel below carries a
          render badge in its top-right corner — watch it while you click.
        </p>
      </div>

      <Panel
        step={1}
        title="State belongs to the instance"
        description="Three copies of one component, three independent values."
      >
        <CounterLab />
      </Panel>

      <Panel
        step={2}
        title="The snapshot rule"
        description="Why calling a setter three times does not always add three."
      >
        <BatchingDemo />
      </Panel>

      <Panel
        step={3}
        title="Controlled inputs"
        description="One state object, four fields, and a live view of what is stored."
      >
        <ControlledForm />
      </Panel>

      <Panel
        step={4}
        title="When does React re-render?"
        description="The badges on this page are driven entirely by these three rules."
      >
        <div className="space-y-4">
          <CodeBlock code={RERENDER_RULES} filename="the whole rule set" />

          <div className="grid gap-3 lg:grid-cols-2">
            <Callout variant="learn" title="Re-render is not repaint">
              A re-render means React calls your component function again and compares the result
              with the last one. If nothing differs, the DOM is left completely untouched. Rendering
              is cheap; the expensive part is the DOM work React usually manages to avoid.
            </Callout>

            <Callout variant="pitfall" title="StrictMode doubles the badges in dev">
              Running <code className="font-mono text-xs">npm run dev</code>, every badge climbs by
              2 per interaction. <code className="font-mono text-xs">StrictMode</code> deliberately
              calls each component function twice to surface impure renders — a production build
              climbs by 1. Nothing is broken; React is checking your work.
            </Callout>
          </div>

          <CodeBlock
            code={LAZY_INIT}
            filename="lazy initialisation"
            caption="Pass the function, not its result, when the initial value is expensive to build."
          />

          <Callout variant="exercise" title="Prove the bail-out">
            Add a button calling <code className="font-mono text-xs">setDirect(direct)</code> — the
            value it already holds — to{' '}
            <code className="font-mono text-xs">BatchingDemo.tsx</code>. Click it repeatedly. The
            render badge does not move: React compares with{' '}
            <code className="font-mono text-xs">Object.is</code> and skips the work when nothing
            changed.
          </Callout>
        </div>
      </Panel>

      <Panel
        step={5}
        title="What you should be able to answer now"
        description="If any of these are shaky, the panel that covers it is worth a second pass."
      >
        <ul className="space-y-2 text-sm leading-relaxed text-muted">
          {RECAP_QUESTIONS.map((q) => (
            <li key={q}>• {q}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Next up: <strong className="text-text">Module 3 — Side Effects</strong>, where components
          start talking to the world outside React.
        </p>
      </Panel>
    </div>
  );
}
