import { LifecycleLab } from '@/components/module3/LifecycleLab';
import { FetchDemo } from '@/components/module3/FetchDemo';
import { ResizeListener } from '@/components/module3/ResizeListener';
import { TimerDemo } from '@/components/module3/TimerDemo';
import { Panel } from '@/components/ui/Panel';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { NOT_AN_EFFECT, RECAP_QUESTIONS } from '@/config/module3Data';

/**
 * Module 3 — Side Effects.
 *
 * The through-line: rendering is supposed to be pure. Anything that reaches
 * outside React — the network, the DOM, timers, subscriptions — has to happen
 * somewhere else, and useEffect is that somewhere.
 *
 * The lesson most people skip is the return value. Every demo on this page is
 * really about the cleanup function.
 */
export function Module3Effects() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-text">Side Effects</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Rendering must be pure: same props and state in, same JSX out, no reaching outside. But
          real apps do reach outside — they fetch, subscribe, and set timers.{' '}
          <code className="font-mono text-xs">useEffect</code> is where that happens, and the
          function it returns is how you undo it. Every timeline on this page is showing you the
          same three moments: setup, teardown, setup again.
        </p>
      </div>

      <Panel
        step={1}
        title="The dependency array"
        description="Three effects, three arrays, one click — watch which ones fire."
      >
        <LifecycleLab />
      </Panel>

      <Panel
        step={2}
        title="Fetching data"
        description="Loading, success, error — and the race condition cleanup exists to solve."
      >
        <FetchDemo />
      </Panel>

      <Panel
        step={3}
        title="Subscriptions"
        description="Reading the window, and giving the listener back when you are done."
      >
        <ResizeListener />
      </Panel>

      <Panel
        step={4}
        title="Timers, and the leak you can see"
        description="Skip the cleanup and watch the tick rate climb with every remount."
      >
        <TimerDemo />
      </Panel>

      <Panel
        step={5}
        title="When NOT to use an effect"
        description="The most common useEffect bug is an effect that should not exist."
      >
        <div className="space-y-4">
          <CodeBlock code={NOT_AN_EFFECT} filename="effects that should not be effects" />

          <div className="grid gap-3 lg:grid-cols-2">
            <Callout variant="learn" title="If you can calculate it, calculate it">
              Derived values belong in the render body, not in state kept in sync by an effect. The
              effect version renders twice and is briefly wrong in between — and eventually the two
              drift apart for good.
            </Callout>

            <Callout variant="learn" title="Effects are for synchronising, not reacting">
              “When the user clicks, do X” is an event handler. “While this component is on screen,
              keep it in sync with something external” is an effect. If you can name the event, you
              probably do not want an effect.
            </Callout>

            <Callout variant="pitfall" title="Effects run after paint">
              The browser paints, then effects run. Measuring or mutating layout in a plain effect
              can produce a visible flicker — that is what{' '}
              <code className="font-mono text-xs">useLayoutEffect</code> exists for, and it is the
              only time you should reach for it.
            </Callout>

            <Callout variant="exercise" title="Delete an effect">
              Find the derived-value example above in your own code — a{' '}
              <code className="font-mono text-xs">useState</code> plus a{' '}
              <code className="font-mono text-xs">useEffect</code> that only ever calls its setter.
              Replace both with a single const. The component gets shorter and stops being briefly
              wrong.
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
          Next up: <strong className="text-text">Module 4 — Performance & Optimization</strong>,
          where the render badges from Module 2 come back and we start making them stop moving.
        </p>
      </Panel>
    </div>
  );
}
