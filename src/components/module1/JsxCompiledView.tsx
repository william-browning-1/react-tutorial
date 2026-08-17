import { useState } from 'react';
import type { DemoCardProps } from '@/types';
import { buildCompiledSource, buildJsxSource } from '@/config/module1Data';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Callout } from '@/components/ui/Callout';
import { cn } from '@/utils/cn';

/**
 * JsxCompiledView — the same element, shown as JSX and as the function call it
 * becomes.
 *
 * CONCEPT: JSX is not part of JavaScript and it is not a template language. It
 * is syntax sugar for nested React.createElement() calls, and a build step
 * (Vite, via Babel/SWC) rewrites it before the browser ever sees it.
 *
 * Once you have read the right-hand tab a few times, the rules on the left
 * stop feeling arbitrary:
 *   - props are just an object literal, so `{}` is how you escape into JS
 *   - `isPinned` alone means `isPinned: true`, like any object shorthand
 *   - children are trailing arguments, not an attribute
 *   - a capitalized name is a *variable reference*; a lowercase one is the
 *     string "div" — which is why <demoCard /> silently renders nothing
 *
 * Both strings are generated from the live prop values, so every switch you
 * flip rewrites both panels.
 */

type Tab = 'jsx' | 'compiled';

interface JsxCompiledViewProps {
  values: Omit<DemoCardProps, 'children'>;
}

export function JsxCompiledView({ values }: JsxCompiledViewProps) {
  const [tab, setTab] = useState<Tab>('jsx');

  // LEARN: `values` has no `children` key, but DemoCardProps requires the rest.
  // The cast below is safe because the builders only read the six data props —
  // they never touch children.
  const props = values as DemoCardProps;

  const source = tab === 'jsx' ? buildJsxSource(props) : buildCompiledSource(props);

  return (
    <div className="space-y-3">
      <div
        role="tablist"
        aria-label="Source view"
        className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5"
      >
        {(
          [
            { id: 'jsx', label: 'Raw JSX', hint: 'What you write' },
            { id: 'compiled', label: 'Compiled', hint: 'What runs' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              tab === t.id
                ? 'bg-surface text-accent shadow-sm'
                : 'text-muted hover:text-text',
            )}
          >
            {t.label}
            <span className="ml-1.5 hidden opacity-60 sm:inline">{t.hint}</span>
          </button>
        ))}
      </div>

      <CodeBlock
        code={source}
        filename={tab === 'jsx' ? 'what you write' : 'what the browser runs'}
      />

      {tab === 'jsx' ? (
        <Callout variant="learn" title="Braces are the escape hatch into JavaScript">
          <code className="font-mono text-xs">title="Deploy"</code> passes a string, but{' '}
          <code className="font-mono text-xs">elevation={'{2}'}</code> needs braces because 2 is a
          number, not text. Anything inside <code className="font-mono text-xs">{'{}'}</code> is a
          real JS expression.
        </Callout>
      ) : (
        <Callout variant="learn" title="Props are an ordinary object argument">
          Everything after the component name is one object literal, and children follow as extra
          arguments. There is no magic — <code className="font-mono text-xs">createElement</code> is
          a normal function returning a plain description of UI.
        </Callout>
      )}

      <Callout variant="exercise" title="Watch the boolean shorthand">
        Toggle <code className="font-mono text-xs">isPinned</code> on and switch between tabs. In
        JSX it collapses to a bare <code className="font-mono text-xs">isPinned</code>; compiled, it
        is always <code className="font-mono text-xs">isPinned: true</code>. Now turn{' '}
        <code className="font-mono text-xs">badgeCount</code> off and watch the prop disappear from
        both.
      </Callout>
    </div>
  );
}
