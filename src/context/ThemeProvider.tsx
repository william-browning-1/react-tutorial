import { useEffect, useState, type ReactNode } from 'react';
import { ThemeContext, THEME_STORAGE_KEY, type Theme } from './theme-context';

/**
 * ThemeProvider — owns the theme state and publishes it to the whole tree.
 *
 * CONCEPT: Context solves prop drilling. Theme is needed by the toggle button
 * in the top bar and by nothing in between, so threading a `theme` prop
 * through AppShell -> TopBar -> ThemeToggle would mean two components carrying
 * a prop only the third one uses.
 *
 * Module 5 pulls this apart properly. This file is the working example the
 * learner is already using before they get there.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  // LEARN: passing a *function* to useState makes it a lazy initializer —
  // React calls it once on mount instead of on every render. With
  // useState(localStorage.getItem(...)) the read would run on every single
  // render and the result would be discarded every time but the first.
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // EXERCISE: change the deps array above from [theme] to [] and toggle the
  // theme. State updates and React re-renders, but the class on <html> never
  // changes again — proof that the deps array controls when an effect re-runs,
  // not whether the component re-renders.

  // LEARN: the updater form `setTheme(t => ...)` reads the value React is
  // about to commit rather than the `theme` captured when this render ran.
  // With `setTheme(theme === 'dark' ? ...)` two rapid clicks could both read
  // the same stale `theme` and cancel each other out.
  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  // PITFALL: this object literal is rebuilt on every render, so every consumer
  // re-renders even when nothing it cares about changed. Harmless here (the
  // whole app re-theming is the point), but it is the classic context
  // performance trap — Module 5 shows how useMemo fixes it.
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}
