import { useContext } from 'react';
import { ThemeContext } from '@/context/theme-context';

/**
 * useTheme — read the current theme and the toggle function.
 *
 * CONCEPT: this one-line wrapper is a convention worth copying. Components
 * import `useTheme` instead of importing both `useContext` and `ThemeContext`,
 * which keeps the context's shape an implementation detail. If the provider
 * later swaps to a reducer or an external store, only this file changes.
 *
 * This is also the simplest possible custom hook — Module 6 builds up from
 * exactly this shape.
 */
export function useTheme() {
  return useContext(ThemeContext);
}
