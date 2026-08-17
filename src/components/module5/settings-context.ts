import { createContext, useContext } from 'react';
import type { DemoFlags, DemoProfile, DemoSettings, DemoTheme } from '@/types';

/**
 * The demo settings context.
 *
 * Note this is deliberately NOT the app's own theme context (`src/context/`).
 * App-wide contexts live there; this one is teaching material colocated with
 * the module that uses it, so a learner can break it without breaking the
 * sandbox they are reading it in.
 *
 * CONCEPT: context is a *transport*, not a state manager. It moves a value
 * from a provider down to any descendant that asks for it, skipping every
 * component in between. It does not store anything itself — the state still
 * lives in some component's useState — and it does nothing to batch, select,
 * or optimise reads.
 */

export const DEFAULT_SETTINGS: DemoSettings = {
  theme: 'midnight',
  profile: { name: 'Ada', role: 'Engineer' },
  flags: { beta: true, analytics: false },
};

export interface SettingsContextValue {
  settings: DemoSettings;
  setTheme: (theme: DemoTheme) => void;
  setProfile: (profile: DemoProfile) => void;
  toggleFlag: (flag: keyof DemoFlags) => void;
}

/**
 * PITFALL: the default value is only used when a component calls useContext
 * with **no matching provider above it**. It is not a fallback that merges
 * with the provider's value — a common misreading. Most bugs here are a
 * consumer rendered outside the provider silently getting these defaults
 * instead of an error.
 */
export const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  setTheme: () => {},
  setProfile: () => {},
  toggleFlag: () => {},
});

/**
 * The read hook. Every component that calls this is *subscribed*: when the
 * provider's `value` changes identity, this component re-renders — whether or
 * not the field it actually reads was the thing that changed.
 *
 * That last point is the single most important limitation of context, and the
 * reason the splitting panel exists.
 */
export function useSettings() {
  return useContext(SettingsContext);
}
