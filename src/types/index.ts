import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * Shared types for the sandbox.
 *
 * CONCEPT: types live in one place when more than one module needs them, and
 * next to the component when only that component needs them. DemoCardProps is
 * here because the controls panel, the props table, and the code generator all
 * have to agree on its exact shape.
 */

/** One entry in the sidebar. Drives both navigation and the placeholder pages. */
export interface Module {
  slug: string;
  order: number;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  /** 'ready' renders a real page; 'planned' renders ModulePlaceholder. */
  status: 'ready' | 'planned';
  /** Hook and API names this module teaches — shown as chips in the sidebar. */
  concepts: string[];
  /** What the module will contain. Shown on the placeholder page. */
  plannedDemos: string[];
}

/** The visual accent a DemoCard renders with. */
export type CardTheme = 'indigo' | 'emerald' | 'amber' | 'rose';

/**
 * Props for the Module 1 demo component.
 *
 * LEARN: `?` marks a prop optional — callers may omit it and TypeScript will
 * not complain. Everything without `?` is required at every call site.
 */
export interface DemoCardProps {
  /** Required: there is no sensible default for a card's own title. */
  title: string;
  /** A union type, not `string`. TS now rejects theme="purple" at compile time. */
  theme: CardTheme;
  /** 0 = flat, 3 = floating. */
  elevation: number;
  isPinned: boolean;
  showFooter: boolean;
  /** Optional — a card with no badge simply omits it. */
  badgeCount?: number;
  /** Anything between <DemoCard> and </DemoCard>. */
  children?: ReactNode;
}

/** One row of the live props table. */
export interface PropRow {
  name: string;
  /** The TypeScript type as written in the interface, shown verbatim. */
  type: string;
  value: string | number | boolean | undefined;
  required: boolean;
  description: string;
}

/** A labelled before/after pair for the JSX vs. compiled panel. */
export interface CodeSample {
  jsx: string;
  compiled: string;
}

/* -------------------------------------------------------------------------
 * Module 2 — State Management
 * ---------------------------------------------------------------------- */

/** The roles offered by the controlled form's dropdown. */
export type SignupRole = 'learner' | 'engineer' | 'teacher';

/**
 * The whole form as one state object.
 *
 * LEARN: grouping related fields into a single interface is what lets
 * ControlledForm use one `useState` and one generic `updateField` helper
 * instead of four separate state variables and four setters.
 */
export interface SignupForm {
  name: string;
  email: string;
  role: SignupRole;
  subscribed: boolean;
}

/* -------------------------------------------------------------------------
 * Module 3 — Side Effects
 * ---------------------------------------------------------------------- */

/**
 * The four things worth marking on an effect timeline.
 *
 * LEARN: React has no "update" or "cleanup" lifecycle API — there is only the
 * effect function and the function it returns. These labels are ours, applied
 * by watching *when* those two run.
 */
export type EffectEventKind = 'mount' | 'update' | 'cleanup' | 'info';

/** One entry in an EffectTimeline. */
export interface EffectEvent {
  id: number;
  kind: EffectEventKind;
  /** Short label, e.g. 'effect ran' or 'listener removed'. */
  label: string;
  /** Optional extra context, rendered in mono. */
  detail?: string;
  /** Wall-clock time, formatted for display only. */
  at: string;
}

/** The states a simulated request can be in. */
export type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

/** The fake record returned by the simulated API. */
export interface DemoUser {
  id: number;
  name: string;
  role: string;
  /** How long this record takes to "arrive" — drives the race-condition demo. */
  latencyMs: number;
}

/* -------------------------------------------------------------------------
 * Module 4 — Performance & Optimization
 * ---------------------------------------------------------------------- */

/** One row in the expensive-filter dataset. */
export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  rating: number;
}

/** Settings passed to the memo demo's children as a single object prop. */
export interface ChildConfig {
  accent: string;
  compact: boolean;
}

/* -------------------------------------------------------------------------
 * Module 5 — Context API & Global State
 * ---------------------------------------------------------------------- */

export type DemoTheme = 'midnight' | 'sunrise' | 'forest';

export interface DemoProfile {
  name: string;
  role: string;
}

export interface DemoFlags {
  beta: boolean;
  analytics: boolean;
}

/**
 * The mini settings manager shared across the demo tree.
 *
 * LEARN: these three slices are grouped into one object on purpose — it is the
 * shape most apps reach for first, and it is exactly the shape that makes
 * every consumer re-render when any single field changes. The context-splitting
 * panel shows what to do about that.
 */
export interface DemoSettings {
  theme: DemoTheme;
  profile: DemoProfile;
  flags: DemoFlags;
}

/** What a node in the tree viewer is doing with context. */
export type NodeRole = 'provider' | 'passthrough' | 'consumer';
