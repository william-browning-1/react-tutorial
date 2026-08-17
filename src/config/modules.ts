import { Blocks, ToggleLeft, Repeat, Gauge, Share2, Puzzle } from 'lucide-react';
import type { Module } from '@/types';

/**
 * The curriculum. Single source of truth for the sidebar, the routes, and the
 * placeholder pages.
 *
 * CONCEPT: this is the config-driven pattern. The sidebar does not hardcode
 * six <NavLink>s — it maps over this array. Adding Module 7 means adding an
 * object here, not editing three components.
 *
 * To promote a module from placeholder to real: flip `status` to 'ready' and
 * add its <Route> in src/App.tsx.
 */
export const MODULES: Module[] = [
  {
    slug: 'jsx-props',
    order: 1,
    title: 'Components, JSX & Props',
    subtitle: 'The unit of everything in React',
    icon: Blocks,
    status: 'ready',
    concepts: ['JSX', 'props', 'children', 'composition'],
    plannedDemos: [],
  },
  {
    slug: 'state',
    order: 2,
    title: 'State Management',
    subtitle: 'useState and re-renders',
    icon: ToggleLeft,
    status: 'ready',
    concepts: ['useState', 'batching', 'controlled inputs'],
    plannedDemos: [],
  },
  {
    slug: 'effects',
    order: 3,
    title: 'Side Effects',
    subtitle: 'useEffect and the component lifecycle',
    icon: Repeat,
    status: 'ready',
    concepts: ['useEffect', 'cleanup', 'dependency arrays'],
    plannedDemos: [],
  },
  {
    slug: 'performance',
    order: 4,
    title: 'Performance & Optimization',
    subtitle: 'Making React do less work',
    icon: Gauge,
    status: 'ready',
    concepts: ['useMemo', 'useCallback', 'React.memo'],
    plannedDemos: [],
  },
  {
    slug: 'context',
    order: 5,
    title: 'Context API & Global State',
    subtitle: 'Sharing state without prop drilling',
    icon: Share2,
    status: 'ready',
    concepts: ['createContext', 'useContext', 'providers'],
    plannedDemos: [],
  },
  {
    slug: 'custom-hooks',
    order: 6,
    title: 'Custom Hooks',
    subtitle: 'Extracting logic you keep rewriting',
    icon: Puzzle,
    status: 'ready',
    concepts: ['useLocalStorage', 'useDebounce', 'useFetch'],
    plannedDemos: [],
  },
];

/** Look up a module by its URL slug. Returns undefined for unknown slugs. */
export function getModule(slug: string | undefined): Module | undefined {
  return MODULES.find((m) => m.slug === slug);
}
