import { createContext } from 'react';

/**
 * The theme context object, deliberately in its own file.
 *
 * CONCEPT: Vite's Fast Refresh can only hot-reload a module when that module
 * exports *only* React components. A file exporting both a component
 * (ThemeProvider) and a plain value (this context object) forces a full page
 * reload on every edit — and in a context file, that also throws away the
 * state of everything below the provider.
 *
 * Splitting them is the standard fix, and the lint rule
 * `react(only-export-components)` is what flags it.
 */

export type Theme = 'dark' | 'light';

export interface ThemeContextValue {
  theme: Theme;
  toggle: () => void;
}

// The default is only used when a component calls useTheme() with no provider
// above it. A no-op toggle keeps that case from crashing.
export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggle: () => {},
});

/** Shared with the inline script in index.html — keep the two in sync. */
export const THEME_STORAGE_KEY = 'sandbox-theme';
