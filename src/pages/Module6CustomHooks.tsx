import { LocalStorageDemo } from '@/components/module6/LocalStorageDemo';
import { ComposedSearch } from '@/components/module6/ComposedSearch';
import { BeforeAfter } from '@/components/module6/BeforeAfter';
import { Panel } from '@/components/ui/Panel';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { RECAP_QUESTIONS, RULES_CODE } from '@/config/module6Data';

/**
 * Module 6 — Custom Hooks. The capstone.
 *
 * Every idea from the previous five modules shows up inside the three hooks on
 * this page: lazy initialisers and updater forms (Module 2), cleanup functions
 * and race guards (Module 3), identity-stable callbacks (Module 4), and the
 * distinction between sharing logic and sharing data (Module 5).
 *
 * The point to land: a custom hook is not a React feature. It is a function.
 * Everything that makes it work is what you already know.
 */
export function Module6CustomHooks() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-text">Custom Hooks</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          A custom hook is a function whose name starts with <code className="font-mono text-xs">use</code>{' '}
          and which calls other hooks. That is the entire definition — there is no registration and
          no React API involved. What follows is three real ones, each built out of the rules from
          the previous five modules.
        </p>
      </div>

      <Panel
        step={1}
        title="useLocalStorage"
        description="State that survives a reload — and stays in sync across tabs."
      >
        <LocalStorageDemo />
      </Panel>

      <Panel
        step={2}
        title="useDebounce + useFetch, composed"
        description="Two hooks that have never heard of each other, working together."
      >
        <ComposedSearch />
      </Panel>

      <Panel
        step={3}
        title="Before and after"
        description="The same three jobs, written inline and written as hooks."
      >
        <BeforeAfter />
      </Panel>

      <Panel
        step={4}
        title="The rules"
        description="Everything that is true of built-in hooks is true of yours."
      >
        <div className="space-y-4">
          <CodeBlock code={RULES_CODE} filename="what a custom hook is, and is not" />

          <div className="grid gap-3 lg:grid-cols-2">
            <Callout variant="learn" title="Hooks share logic, never data">
              Two components calling <code className="font-mono text-xs">useLocalStorage</code> get
              two independent pieces of state — exactly like two calls to{' '}
              <code className="font-mono text-xs">useState</code>. If you want them to share a{' '}
              <em>value</em>, that is Module 5's job, not a hook's.
            </Callout>

            <Callout variant="learn" title="Borrow an API the caller already knows">
              <code className="font-mono text-xs">useLocalStorage</code> returns a{' '}
              <code className="font-mono text-xs">[value, setValue]</code> tuple and supports the
              updater form because it is standing in for useState. Matching the shape of the thing
              you are replacing makes the hook invisible at the call site.
            </Callout>

            <Callout variant="pitfall" title="Returned functions need stable identity">
              A hook that returns a fresh callback every render pushes a re-render into every
              memoised child downstream. Wrap returned functions in{' '}
              <code className="font-mono text-xs">useCallback</code> — a hook is a library to its
              callers, and libraries should not sabotage their users' memoisation.
            </Callout>

            <Callout variant="exercise" title="Extract one yourself">
              Open <code className="font-mono text-xs">src/components/module3/ResizeListener.tsx</code>{' '}
              and pull its effect into a <code className="font-mono text-xs">useWindowSize()</code>{' '}
              hook. You will need the lazy initialiser, the named handler, and the cleanup —
              Modules 2 and 3 in about twelve lines.
            </Callout>
          </div>
        </div>
      </Panel>

      <Panel
        step={5}
        title="What you should be able to answer now"
        description="The last set. If these all land, you have the whole course."
      >
        <ul className="space-y-2 text-sm leading-relaxed text-muted">
          {RECAP_QUESTIONS.map((q) => (
            <li key={q}>• {q}</li>
          ))}
        </ul>

        <div className="mt-5 rounded-lg border border-accent/40 bg-accent-soft p-4">
          <h3 className="text-sm font-semibold text-text">That is all six modules.</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Components and props, state and re-renders, effects and cleanup, identity and
            memoisation, context, and now hooks. Every file under{' '}
            <code className="font-mono text-xs">src/</code> is annotated — the{' '}
            <code className="font-mono text-xs">// EXERCISE:</code> comments are the part worth
            doing next. Break something and watch what happens; that is the fastest way to find out
            whether you actually believe any of this yet.
          </p>
        </div>
      </Panel>
    </div>
  );
}
