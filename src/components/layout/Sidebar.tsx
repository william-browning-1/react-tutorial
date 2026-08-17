import { NavLink } from 'react-router-dom';
import { Lock, Sparkles } from 'lucide-react';
import { MODULES } from '@/config/modules';
import { cn } from '@/utils/cn';

/**
 * Sidebar — the curriculum navigation.
 *
 * CONCEPT: there are no hardcoded links here. The list is MODULES.map(...),
 * so the sidebar, the routes, and the placeholder pages can never drift out of
 * sync — they all read the same array.
 *
 * WHEN TO USE this pattern: any list where "add another one" should mean
 * editing data, not editing JSX.
 */

interface SidebarProps {
  /** Called after a link is chosen, so the mobile drawer can close itself. */
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  return (
    <nav aria-label="Modules" className="flex h-full flex-col gap-1 overflow-y-auto p-3">
      <div className="px-2 pb-3 pt-1">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="text-sm font-semibold text-text">React Sandbox</span>
        </div>
        <p className="mt-1 text-xs text-muted">Learn by breaking things</p>
      </div>

      {MODULES.map((mod) => {
        const Icon = mod.icon;
        const isPlanned = mod.status === 'planned';

        return (
          // LEARN: `key` goes on the outermost element returned by map(), and
          // it must be stable and unique. `mod.slug` qualifies; the array index
          // would not, because it changes if the curriculum is ever reordered.
          <NavLink
            key={mod.slug}
            to={`/module/${mod.slug}`}
            onClick={onNavigate}
            // NavLink hands its render function an `isActive` flag, which
            // saves comparing useLocation() against the path by hand.
            className={({ isActive }) =>
              cn(
                'group flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                isActive
                  ? 'bg-accent-soft text-accent'
                  : 'text-muted hover:bg-surface-2 hover:text-text',
              )
            }
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wide opacity-60">
                  Module {mod.order}
                </span>
                {isPlanned && (
                  <Lock className="h-3 w-3 opacity-50" aria-label="Not built yet" />
                )}
              </span>
              <span className="block truncate text-sm font-medium">{mod.title}</span>
              <span className="block truncate text-xs opacity-70">{mod.subtitle}</span>
            </span>
          </NavLink>
        );
      })}

      <p className="mt-auto px-2.5 pt-4 text-xs leading-relaxed text-muted">
        Every file in <code className="font-mono">src/</code> is annotated. Read the source
        alongside the demos.
      </p>
    </nav>
  );
}
