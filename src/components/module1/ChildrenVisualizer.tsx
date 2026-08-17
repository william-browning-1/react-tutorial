import { DemoCard } from './DemoCard';
import { CHILDREN_VARIANTS } from '@/config/module1Data';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Callout } from '@/components/ui/Callout';

/**
 * ChildrenVisualizer — the same component, called three different ways.
 *
 * CONCEPT: `children` is what makes React components composable. Without it,
 * every container would need a `content` prop, and a container that holds
 * arbitrary UI would need that prop typed as ReactNode anyway — at which point
 * you have reinvented children with worse ergonomics.
 *
 * The dashed outline below marks the children slot, so it is obvious which
 * part of the rendered card came from the caller rather than from DemoCard.
 */

/** A dashed wrapper so the caller-supplied region is visually unmistakable. */
function ChildrenSlot({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-accent/60 bg-accent-soft/40 p-2">
      {children}
    </div>
  );
}

/**
 * Returns the children for a variant — or undefined, meaning "pass none".
 *
 * PITFALL: it is tempting to write the three cases inline between the tags:
 *
 *   <DemoCard>
 *     {id === 'text' && <Slot>…</Slot>}
 *     {id === 'elements' && <Slot>…</Slot>}
 *   </DemoCard>
 *
 * That looks equivalent and is not. Two expressions between the tags means
 * children is the ARRAY [false, false] for the empty case — not undefined —
 * so DemoCard's `children ?? fallback` never fires and the card renders blank.
 * `??` only substitutes for null and undefined, and an array of falsy values
 * is neither. Returning undefined from a function passes genuinely no
 * children, which is what this demo is trying to show.
 */
function renderChildren(id: string): React.ReactNode | undefined {
  if (id === 'text') return <ChildrenSlot>Just some text.</ChildrenSlot>;

  if (id === 'elements') {
    return (
      <ChildrenSlot>
        <p>First paragraph.</p>
        <p className="mt-1">Second paragraph.</p>
      </ChildrenSlot>
    );
  }

  return undefined;
}

export function ChildrenVisualizer() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        {CHILDREN_VARIANTS.map((variant) => (
          <div key={variant.id} className="space-y-2">
            <h3 className="text-sm font-medium text-text">{variant.label}</h3>

            <CodeBlock code={variant.jsx} />

            <DemoCard
              title={variant.label}
              theme="indigo"
              elevation={1}
              isPinned={false}
              showFooter={false}
            >
              {/* LEARN: each variant passes something structurally different
                  as children — a string, several elements, or undefined.
                  DemoCard's code does not change for any of them. */}
              {renderChildren(variant.id)}
            </DemoCard>

            <p className="text-xs leading-relaxed text-muted">{variant.explanation}</p>
          </div>
        ))}
      </div>

      <Callout variant="pitfall" title="Multiple children means an array">
        With two or more children React hands your component an array, which is why lists need{' '}
        <code className="font-mono text-xs">key</code>. A single child is passed as-is, not wrapped
        — so code that assumes <code className="font-mono text-xs">children.map(...)</code> breaks
        the moment someone passes one element. Use{' '}
        <code className="font-mono text-xs">React.Children.map</code> if you must iterate.
      </Callout>

      <Callout variant="exercise" title="Break the empty case">
        Open <code className="font-mono text-xs">DemoCard.tsx</code> and change{' '}
        <code className="font-mono text-xs">{'{children ?? <p>…</p>}'}</code> to just{' '}
        <code className="font-mono text-xs">{'{children}'}</code>. The third card collapses to an
        empty box. Every component that accepts children should decide what "none" looks like.
      </Callout>
    </div>
  );
}
