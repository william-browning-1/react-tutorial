import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { TreeNode } from './TreeNode';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { DRILLED_CODE, CONTEXT_CODE } from '@/config/module5Data';
import type { DemoTheme } from '@/types';

/**
 * PropDrillingComparison — the same five levels, built the other way.
 *
 * CONCEPT: prop drilling is not *wrong*. For two or three levels it is
 * simpler, more explicit, and easier to trace than context — you can see
 * exactly where a value comes from by reading the JSX.
 *
 * What it costs is coupling. Every component in the chain has to declare,
 * accept and forward a prop it does not use. Rename the prop and you edit five
 * files. Add a second value and every signature grows again. That is the pain
 * context removes, and it is why the threshold is usually "three levels, or
 * more than one value".
 */

/* Every node below takes `theme` purely to hand it downwards. */

function DrilledBadge({ theme }: { theme: DemoTheme }) {
  return <TreeNode name="<Badge>" role="consumer" detail={`theme = "${theme}" (finally used)`} />;
}

function DrilledToolbar({ theme }: { theme: DemoTheme }) {
  return (
    <TreeNode name="<Toolbar>" role="passthrough" detail="takes theme, forwards theme">
      <DrilledBadge theme={theme} />
    </TreeNode>
  );
}

function DrilledCard({ theme }: { theme: DemoTheme }) {
  return (
    <TreeNode name="<Card>" role="passthrough" detail="takes theme, forwards theme">
      <DrilledToolbar theme={theme} />
    </TreeNode>
  );
}

function DrilledContentArea({ theme }: { theme: DemoTheme }) {
  return (
    <TreeNode name="<ContentArea>" role="passthrough" detail="takes theme, forwards theme">
      <DrilledCard theme={theme} />
    </TreeNode>
  );
}

function DrilledAppFrame({ theme }: { theme: DemoTheme }) {
  return (
    <TreeNode name="<AppFrame>" role="passthrough" detail="takes theme, forwards theme">
      <DrilledContentArea theme={theme} />
    </TreeNode>
  );
}

export function PropDrillingComparison() {
  const [theme, setTheme] = useState<DemoTheme>('midnight');

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">
              Set theme
            </span>
            {(['midnight', 'sunrise', 'forest'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={
                  t === theme
                    ? 'rounded-md border border-accent bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent'
                    : 'rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted hover:border-accent hover:text-accent'
                }
              >
                {t}
              </button>
            ))}
          </div>

          <DrilledAppFrame theme={theme} />

          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted">
            <ArrowDown className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Every badge climbs on every change. Each node receives a new{' '}
            <code className="font-mono">theme</code> prop, so each one genuinely has to re-render —
            there is nothing to skip.
          </p>
        </div>

        <div className="space-y-3">
          <CodeBlock code={DRILLED_CODE} filename="prop drilling — five signatures" />
          <CodeBlock code={CONTEXT_CODE} filename="context — one signature" />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="Prop drilling is honest, and that is its strength">
          You can trace any value to its source by reading upward. No indirection, no hidden
          coupling, and a component that takes everything it needs as props is trivially testable.
          Reach for context when the forwarding becomes the majority of your signatures.
        </Callout>

        <Callout variant="pitfall" title="Context is not free either">
          A component that reads context can no longer be rendered anywhere without that provider
          above it — which shows up first in tests. And you lose the ability to see, from the call
          site, what a component actually depends on.
        </Callout>
      </div>

      <Callout variant="exercise" title="Count the edits">
        Add a second value — say <code className="font-mono text-xs">density</code> — to both
        versions. In the drilled tree you touch five component signatures and five call sites. In
        the context tree you touch the context type and the one component that reads it. Now
        imagine the tree is fifteen levels deep instead of five.
      </Callout>
    </div>
  );
}
