import { Menu } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

/**
 * TopBar — breadcrumb, mobile menu button, theme toggle.
 *
 * LEARN: `onMenuClick` is a function passed down as a prop. This is how a
 * child talks back to its parent in React — the parent owns the state (is the
 * drawer open?) and lends the child a way to request a change. Data flows
 * down, events flow up.
 */

interface TopBarProps {
  moduleNumber: number | null;
  title: string;
  onMenuClick: () => void;
}

export function TopBar({ moduleNumber, title, onMenuClick }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-surface/90 px-4 py-3 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open module menu"
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden"
      >
        <Menu className="h-4 w-4" />
      </button>

      <div className="min-w-0 flex-1">
        {moduleNumber !== null && (
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
            Module {moduleNumber}
          </span>
        )}
        <h1 className="truncate text-sm font-semibold text-text sm:text-base">{title}</h1>
      </div>

      <ThemeToggle />
    </header>
  );
}
