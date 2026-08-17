import type { DemoCardProps } from '@/types';
import { PROP_DOCS } from '@/config/module1Data';
import { cn } from '@/utils/cn';

/**
 * PropsTable — every prop, its declared type, and its live value.
 *
 * CONCEPT: the flash-on-change effect is done with zero state and zero
 * effects. Each row's `key` includes its current value, so when the value
 * changes React sees a *different* key, treats it as a brand new element,
 * unmounts the old row and mounts a fresh one — which restarts the CSS
 * animation from the top.
 *
 * That is normally the bug people fight ("why did my input lose focus?").
 * Here it is exactly what we want, which makes it a good way to feel what
 * `key` actually controls: identity, not order.
 */

interface PropsTableProps {
  values: Omit<DemoCardProps, 'children'>;
  /** Rendered as the children row's value, e.g. '<p>Ship it before Friday.</p>'. */
  childrenSummary: string;
}

/** Renders a value the way it would be written in source, not via toString(). */
function formatValue(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return `"${value}"`;
  return String(value);
}

export function PropsTable({ values, childrenSummary }: PropsTableProps) {
  const lookup: Record<string, unknown> = {
    ...values,
    children: childrenSummary,
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <th scope="col" className="py-2 pr-3 font-medium">Prop</th>
            <th scope="col" className="py-2 pr-3 font-medium">Type</th>
            <th scope="col" className="py-2 font-medium">Current value</th>
          </tr>
        </thead>
        <tbody>
          {PROP_DOCS.map((doc) => {
            const raw = lookup[doc.name];
            const display = doc.name === 'children' ? childrenSummary : formatValue(raw);

            return (
              <tr
                // The value is part of the key on purpose — see the note above.
                key={`${doc.name}:${display}`}
                className="animate-flash border-b border-border/60 align-top last:border-0"
              >
                <td className="py-2 pr-3">
                  <code className="font-mono text-xs font-semibold text-text">{doc.name}</code>
                  {!doc.required && (
                    <span className="ml-1 text-[10px] uppercase tracking-wide text-muted">
                      optional
                    </span>
                  )}
                  <p className="mt-0.5 max-w-xs text-xs leading-relaxed text-muted">
                    {doc.description}
                  </p>
                </td>
                <td className="py-2 pr-3">
                  <code className="font-mono text-xs text-accent">{doc.type}</code>
                </td>
                <td className="py-2">
                  <code
                    className={cn(
                      'font-mono text-xs',
                      raw === undefined && doc.name !== 'children'
                        ? 'text-muted italic'
                        : 'text-text',
                    )}
                  >
                    {display}
                  </code>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  // EXERCISE: change the key above to just `doc.name`. The rows stop flashing
  // entirely — same key means React reuses the existing DOM node and updates
  // its text in place, so the animation never restarts.
}
