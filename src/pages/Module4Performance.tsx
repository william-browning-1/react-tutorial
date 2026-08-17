import { ExpensiveFilter } from '@/components/module4/ExpensiveFilter';
import { MemoChildLab } from '@/components/module4/MemoChildLab';
import { ReferentialEquality } from '@/components/module4/ReferentialEquality';
import { Panel } from '@/components/ui/Panel';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { PREMATURE, RECAP_QUESTIONS } from '@/config/module4Data';

/**
 * Module 4 — Performance & Optimization.
 *
 * The through-line: all three tools here — React.memo, useMemo, useCallback —
 * are the same idea wearing different hats. Each one asks "is this the same
 * value as last time?" using Object.is, and skips work when the answer is yes.
 *
 * Learn referential equality and none of the three needs memorising.
 */
export function Module4Performance() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-text">Performance & Optimization</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Module 2 made re-renders visible. This one makes them stop. Every tool here rests on a
          single question — <em>is this the same value as last time?</em> — answered with{' '}
          <code className="font-mono text-xs">Object.is</code>. The badges are back, and this time
          they also tell you <strong>why</strong> a component re-rendered.
        </p>
      </div>

      <Panel
        step={1}
        title="useMemo and expensive work"
        description="A 4,000-item filter, with a stopwatch on it."
      >
        <ExpensiveFilter />
      </Panel>

      <Panel
        step={2}
        title="React.memo and the props that defeat it"
        description="Two identical children. One is memoised. Watch how rarely that helps."
      >
        <MemoChildLab />
      </Panel>

      <Panel
        step={3}
        title="Referential equality"
        description="The rule the other two panels are built on."
      >
        <ReferentialEquality />
      </Panel>

      <Panel
        step={4}
        title="When not to optimise"
        description="Most memoisation in real codebases is cost without benefit."
      >
        <div className="space-y-4">
          <CodeBlock code={PREMATURE} filename="memoisation that does not pay" />

          <div className="grid gap-3 lg:grid-cols-2">
            <Callout variant="learn" title="Re-rendering is not the same as slow">
              A re-render calls your function and diffs the result. If the output is unchanged React
              touches no DOM at all. Thousands of components re-rendering cheaply is fine; one
              component doing 40ms of work is not. Measure before you reach for a memo.
            </Callout>

            <Callout variant="learn" title="Every memo has a running cost">
              useMemo and useCallback allocate, store a dependency array, and compare it on every
              render — for ever. On cheap work that is a straight loss, and it is a dependency array
              somebody now has to keep correct.
            </Callout>

            <Callout variant="pitfall" title="Fix the structure first">
              Lifting state too high is the most common cause of a slow tree. Pushing state down
              into the component that actually uses it, or passing children through as a prop,
              eliminates re-renders outright — no memo needed, nothing to keep in sync.
            </Callout>

            <Callout variant="exercise" title="Profile before you optimise">
              Install React DevTools and open the Profiler tab. Record while you interact with the
              panels above. It shows exactly which components rendered and how long each took —
              which is the evidence that should precede any memo you add.
            </Callout>
          </div>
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
          Next up: <strong className="text-text">Module 5 — Context API & Global State</strong>,
          where the referential-equality rule you just learned turns out to matter more than
          anywhere else.
        </p>
      </Panel>
    </div>
  );
}
