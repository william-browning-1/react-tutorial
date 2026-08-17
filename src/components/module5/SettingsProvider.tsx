import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Plus } from 'lucide-react';
import { TreeNode } from './TreeNode';
import { DEFAULT_SETTINGS, SettingsContext, type SettingsContextValue } from './settings-context';
import type { DemoFlags, DemoProfile, DemoSettings, DemoTheme } from '@/types';

/**
 * SettingsProvider — owns the demo state and publishes it.
 *
 * CONCEPT: a provider is just a component that holds state and renders
 * `<Context.Provider value={…}>`. There is nothing special about it. The
 * "global" feeling comes only from where you mount it — everything below can
 * read the value, everything above cannot.
 *
 * Two details in here matter more than they look:
 *
 * 1. **`children` is a prop.** This component never builds the tree it wraps.
 *    When state changes here, this component re-renders but hands back the
 *    *same* `children` element object, and React skips re-rendering that
 *    subtree. Build the tree inside here instead and every pass-through node
 *    below would re-render on every settings change.
 *
 * 2. **The noise counter lives HERE, not in the parent.** That is deliberate
 *    and was a real bug during development: with the counter in the component
 *    that builds the tree, clicking it re-rendered that component, which
 *    recreated `children` and woke the whole subtree — hiding the very effect
 *    the button exists to demonstrate. State that is meant to re-render only
 *    the provider has to live in the provider.
 */

interface SettingsProviderProps {
  children: ReactNode;
  /**
   * When false, the provider's `value` is a fresh object literal every render —
   * the single most common context performance bug.
   */
  stableValue: boolean;
}

export function SettingsProvider({ children, stableValue }: SettingsProviderProps) {
  const [settings, setSettings] = useState<DemoSettings>(DEFAULT_SETTINGS);

  /** Re-renders this provider without touching any setting. */
  const [noise, setNoise] = useState(0);

  // Stable updaters: the updater form means they depend on nothing, so these
  // functions keep the same identity for the life of the provider.
  const setTheme = useCallback((theme: DemoTheme) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const setProfile = useCallback((profile: DemoProfile) => {
    setSettings((prev) => ({ ...prev, profile }));
  }, []);

  const toggleFlag = useCallback((flag: keyof DemoFlags) => {
    setSettings((prev) => ({ ...prev, flags: { ...prev.flags, [flag]: !prev.flags[flag] } }));
  }, []);

  /**
   * PITFALL: this is the trap. Written inline as
   *
   *     <SettingsContext.Provider value={{ settings, setTheme, … }}>
   *
   * the object literal is a NEW object on every render of this provider. Every
   * consumer compares it against the old one with Object.is, sees a
   * difference, and re-renders — even when not one field actually changed.
   *
   * This is Module 4's referential-equality rule, in the place it does the
   * most damage: a context sits above many components at once.
   */
  const memoisedValue = useMemo<SettingsContextValue>(
    () => ({ settings, setTheme, setProfile, toggleFlag }),
    [settings, setTheme, setProfile, toggleFlag],
  );

  // Recreated every render, on purpose, when the toggle is off.
  const unstableValue: SettingsContextValue = { settings, setTheme, setProfile, toggleFlag };

  return (
    <SettingsContext.Provider value={stableValue ? memoisedValue : unstableValue}>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setNoise((n) => n + 1)}
          className="w-full rounded-lg border border-accent/40 bg-accent-soft px-3 py-2 text-sm font-medium text-accent hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Plus className="mr-1 inline h-4 w-4" aria-hidden="true" />
          Re-render the provider: {noise}
        </button>

        {/* This TreeNode is created by THIS component, so its badge is an
            honest render counter for the provider itself. Everything inside
            it arrives as the stable `children` element. */}
        <TreeNode
          name="<SettingsProvider>"
          role="provider"
          detail={`useState + value (${stableValue ? 'useMemo' : 'inline object'})`}
        >
          {children}
        </TreeNode>
      </div>
    </SettingsContext.Provider>
  );
}
