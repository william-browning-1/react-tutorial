import { DeepTree } from '@/components/module5/DeepTree';
import { PropDrillingComparison } from '@/components/module5/PropDrillingComparison';
import { Panel } from '@/components/ui/Panel';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import {
  CHILDREN_AS_PROP,
  NOT_A_STATE_MANAGER,
  RECAP_QUESTIONS,
  SPLIT_CONTEXTS,
} from '@/config/module5Data';

/**
 * Module 5 — Context API & Global State.
 *
 * The through-line: context is a transport for values, not a state manager
 * and not a performance feature. It removes the forwarding boilerplate from
 * the components in between, and that is all it promises.
 *
 * Everything else people expect from it — selective re-renders, cheap
 * updates — comes from Module 4's referential-equality rule, applied at the
 * one place in a tree where it affects the most components at once.
 */
export function Module5Context() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-text">Context API & Global State</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Passing a value through five components so the sixth can use it is the problem context
          solves. It is worth being precise about what that buys you — and what it does not.
          Context does nothing for performance on its own; it is Module 4's identity rule that
          decides how far each update travels.
        </p>
      </div>

      <Panel
        step={1}
        title="The component tree viewer"
        description="Five levels between the provider and the components that read it."
      >
        <DeepTree />
      </Panel>

      <Panel
        step={2}
        title="The same UI, drilled"
        description="No context — every component in the chain forwards a prop it never uses."
      >
        <PropDrillingComparison />
      </Panel>

      <Panel
        step={3}
        title="Why children-as-a-prop matters"
        description="The reason the pass-through nodes above stay quiet."
      >
        <div className="space-y-4">
          <CodeBlock code={CHILDREN_AS_PROP} filename="two ways to render a provider" />

          <div className="grid gap-3 lg:grid-cols-2">
            <Callout variant="learn" title="React bails out on identical elements">
              During reconciliation React compares the new child element against the old one. If
              they are the same object it skips that subtree entirely — no render, no diff. Passing
              the tree in as <code className="font-mono text-xs">children</code> preserves that
              identity across the provider's own re-renders.
            </Callout>

            <Callout variant="pitfall" title="This is not a context feature">
              “Only consumers re-render” is widely repeated and only conditionally true. Build the
              tree inside the provider and every pass-through node re-renders on every settings
              change. The property comes from element identity, not from context.
            </Callout>
          </div>
        </div>
      </Panel>

      <Panel
        step={4}
        title="Splitting a context"
        description="The standard fix for consumers waking up over things they do not read."
      >
        <div className="space-y-4">
          <CodeBlock code={SPLIT_CONTEXTS} filename="one context, or several" />

          <div className="grid gap-3 lg:grid-cols-2">
            <Callout variant="learn" title="Split by update frequency">
              Actions almost never change; the data they act on changes constantly. Separating them
              means a toolbar full of buttons can dispatch without subscribing to anything that
              moves.
            </Callout>

            <Callout variant="exercise" title="Predict the badges">
              In panel 1, change only <code className="font-mono text-xs">flags.beta</code>. Three
              consumers re-render but only one of them reads flags. Sketch which contexts you would
              split that value into to get it down to one — then check your answer against the code
              above.
            </Callout>
          </div>
        </div>
      </Panel>

      <Panel
        step={5}
        title="Context is not a state manager"
        description="What it is good at, and where it stops being the right tool."
      >
        <div className="space-y-4">
          <CodeBlock code={NOT_A_STATE_MANAGER} filename="choosing the right tool" />

          <div className="grid gap-3 lg:grid-cols-2">
            <Callout variant="learn" title="The state still lives in useState">
              Context stores nothing. Some component holds the state and publishes it; context just
              carries it down. Every rule from Module 2 still applies unchanged.
            </Callout>

            <Callout variant="pitfall" title="One giant AppContext ages badly">
              A single context holding everything means every component that reads any part of it
              re-renders on every change to any other part. It works fine at first and degrades
              quietly as the app grows.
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
          {RECAP_QUESTIONS.map((q) => (
            <li key={q}>• {q}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          Next up: <strong className="text-text">Module 6 — Custom Hooks</strong>, where all five
          modules collapse into a single reusable idea.
        </p>
      </Panel>
    </div>
  );
}
