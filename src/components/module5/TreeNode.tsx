import type { ReactNode } from 'react';
import { Boxes, Radio, Share2 } from 'lucide-react';
import { useRenderCount } from '@/hooks/useRenderCount';
import type { NodeRole } from '@/types';
import { cn } from '@/utils/cn';

/**
 * TreeNode — one box in the component-tree viewer.
 *
 * CONCEPT: the badge is a live render count for this specific node. Read the
 * tree top to bottom while you change a setting and you can see exactly how
 * far a context update actually travels.
 *
 * The thing most people expect — "only the components that read context
 * re-render" — is true here, but it is NOT automatic. It works because the
 * tree's JSX is created *outside* the provider and passed in as `children`.
 * React compares elements by identity during reconciliation, sees the same
 * element object, and skips the whole subtree. Build the tree inside the
 * provider instead and every pass-through node re-renders too.
 */

const ROLE_STYLES: Record<NodeRole, { icon: typeof Boxes; box: string; chip: string; label: string }> = {
  provider: {
    icon: Share2,
    box: 'border-accent/50 bg-accent-soft/40',
    chip: 'bg-accent text-on-accent',
    label: 'provider',
  },
  passthrough: {
    icon: Boxes,
    box: 'border-border bg-surface',
    chip: 'bg-surface-2 text-muted',
    label: 'pass-through',
  },
  consumer: {
    icon: Radio,
    box: 'border-learn/50 bg-learn-soft/40',
    chip: 'bg-learn text-on-accent',
    label: 'consumer',
  },
};

interface TreeNodeProps {
  name: string;
  role: NodeRole;
  /** Shown under the name, e.g. the hook it calls. */
  detail?: string;
  children?: ReactNode;
}

export function TreeNode({ name, role, detail, children }: TreeNodeProps) {
  const renders = useRenderCount();
  const style = ROLE_STYLES[role];
  const Icon = style.icon;

  return (
    <div className={cn('rounded-lg border p-2.5', style.box)}>
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
        <code className="font-mono text-xs font-semibold text-text">{name}</code>

        <span
          className={cn(
            'rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide',
            style.chip,
          )}
        >
          {style.label}
        </span>

        {/* Keyed on the count so the badge flashes on each render of THIS node. */}
        <span
          key={renders}
          title={`${name} has rendered ${renders} times`}
          className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1.5 font-mono text-[11px] font-semibold text-accent tabular-nums animate-render-badge"
        >
          {renders}
        </span>
      </div>

      {detail && <p className="mt-1 pl-5 font-mono text-[11px] text-muted">{detail}</p>}

      {/* Nesting is expressed with padding and a left border, so the visual
          depth matches the actual component depth. */}
      {children && <div className="mt-2 space-y-2 border-l border-border pl-3">{children}</div>}
    </div>
  );
}
