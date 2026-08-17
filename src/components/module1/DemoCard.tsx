import { Pin } from 'lucide-react';
import type { CardTheme, DemoCardProps } from '@/types';
import { cn } from '@/utils/cn';

/**
 * DemoCard — the component this entire module is about.
 *
 * CONCEPT: a React component is a plain JavaScript function that takes one
 * argument (props) and returns JSX. That is the whole definition. No class, no
 * lifecycle methods, no framework base type to extend.
 *
 * WHEN TO USE: when a chunk of UI is reused, or when naming it makes the
 * parent readable. "Is this its own thing?" is a better test than line count.
 *
 * RULES:
 *   1. The name must be Capitalized. `<demoCard />` is treated as an unknown
 *      HTML tag and silently renders nothing.
 *   2. Never mutate props. They belong to the parent; this component only
 *      reads them.
 *   3. Same props in, same UI out. No randomness, no reading the clock — those
 *      belong in state or an effect (Modules 2 and 3).
 *
 * Note there is no useState anywhere in this file. Every visible change comes
 * from the parent handing down different props.
 */

/* LEARN: the lookup tables live at module scope, outside the function. Defined
   inside, a new object would be allocated on every single render. Here they
   are built once when the file is first imported. */
const THEME_STYLES: Record<CardTheme, { ring: string; chip: string; bar: string }> = {
  indigo: { ring: 'border-indigo-400/50', chip: 'bg-indigo-500/15 text-indigo-500', bar: 'bg-indigo-500' },
  emerald: { ring: 'border-emerald-400/50', chip: 'bg-emerald-500/15 text-emerald-500', bar: 'bg-emerald-500' },
  amber: { ring: 'border-amber-400/50', chip: 'bg-amber-500/15 text-amber-600', bar: 'bg-amber-500' },
  rose: { ring: 'border-rose-400/50', chip: 'bg-rose-500/15 text-rose-500', bar: 'bg-rose-500' },
};

/* Tailwind cannot see `shadow-${elevation}` — it scans source files for
   complete class names at build time, so any class built by string
   concatenation is never generated. Always map to whole class names. */
const ELEVATION_STYLES = ['shadow-none', 'shadow-sm', 'shadow-md', 'shadow-xl'] as const;

/**
 * LEARN: `{ title, theme, ... }` in the parameter list is destructuring. It is
 * identical to writing `function DemoCard(props)` and then reading
 * `props.title` — just less typing. `badgeCount` is optional, so it may be
 * undefined here, and TypeScript will force you to handle that.
 */
export function DemoCard({
  title,
  theme,
  elevation,
  isPinned,
  showFooter,
  badgeCount,
  children,
}: DemoCardProps) {
  const styles = THEME_STYLES[theme];

  // Clamp rather than trust the caller — a slider is bounded today, but props
  // are just function arguments and nothing stops future code passing 99.
  const shadow = ELEVATION_STYLES[Math.min(Math.max(elevation, 0), ELEVATION_STYLES.length - 1)];

  return (
    <article
      className={cn(
        'rounded-xl border-2 bg-surface transition-shadow',
        styles.ring,
        shadow,
      )}
    >
      <div className={cn('h-1 rounded-t-lg', styles.bar)} />

      <div className="flex items-start justify-between gap-3 px-4 pt-3">
        <h3 className="text-sm font-semibold text-text">{title}</h3>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* PITFALL: this is `badgeCount !== undefined &&`, not `badgeCount &&`.
              With `&&`, a badgeCount of 0 is falsy — but React renders the
              number 0 rather than nothing, so a literal "0" would appear on
              screen. Set the badge to 0 in the controls to see it work. */}
          {badgeCount !== undefined && (
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums',
                styles.chip,
              )}
            >
              {badgeCount}
            </span>
          )}

          {/* `isPinned && <Pin />` is fine here — isPinned is always a boolean,
              so the falsy case is `false`, and React renders nothing for that. */}
          {isPinned && <Pin className="h-3.5 w-3.5 text-muted" aria-label="Pinned" />}
        </div>
      </div>

      {/* LEARN: `children` is the content between <DemoCard> and </DemoCard>.
          It is an ordinary prop — React just fills it in for you from the JSX.
          `??` supplies a fallback only for null/undefined, so a child of 0 or
          an empty string still counts as "the caller passed something". */}
      <div className="px-4 py-3 text-sm text-muted">
        {children ?? (
          <p className="italic opacity-70">This card has no children.</p>
        )}
      </div>

      {showFooter && (
        <footer className="border-t border-border px-4 py-2 text-xs text-muted">
          Rendered from props only — this component holds no state.
        </footer>
      )}
    </article>
  );

  // EXERCISE 1: add `title = 'Untitled'` as a default in the destructuring
  // above, then remove `title` from DemoCardProps' required list. Defaults are
  // just JS default parameters — React has no special API for them.
  //
  // EXERCISE 2: try to mutate a prop — add `title = title.toUpperCase()` as
  // the first line of the function body. It "works", but it is a lie: the
  // parent's value never changed, and the next render overwrites yours.
  // Derive a new local const instead.
}
