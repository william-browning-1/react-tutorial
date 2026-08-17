import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

/**
 * ThemeToggle — flips the app between light and dark.
 *
 * CONCEPT: notice what this component does NOT do. It does not receive a
 * `theme` prop, and AppShell does not pass one. It reaches straight into
 * context with useTheme(). That is the whole value proposition of context:
 * the components in between never learn that theme exists.
 */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      // The button shows the CURRENT theme but its label describes the ACTION.
      // A screen reader user needs to know what pressing it will do.
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
