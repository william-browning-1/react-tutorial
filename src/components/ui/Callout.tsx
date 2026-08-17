import type { ReactNode } from 'react';
import { GraduationCap, Dumbbell, AlertTriangle } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Callout — the on-screen twin of the // LEARN:, // EXERCISE: and // PITFALL:
 * comments in the source files.
 *
 * CONCEPT: a "variant" prop plus a lookup object beats three near-identical
 * components. Adding a fourth variant is one entry in VARIANTS, not a new file.
 *
 * LEARN: the lookup is defined outside the component. Defined inside, a fresh
 * object would be built on every render for no reason. Module 4 shows when
 * that actually costs you something.
 */

type CalloutVariant = 'learn' | 'exercise' | 'pitfall';

const VARIANTS = {
  learn: {
    icon: GraduationCap,
    label: 'Learn',
    box: 'border-learn/40 bg-learn-soft',
    accent: 'text-learn',
  },
  exercise: {
    icon: Dumbbell,
    label: 'Try it',
    box: 'border-exercise/40 bg-exercise-soft',
    accent: 'text-exercise',
  },
  pitfall: {
    icon: AlertTriangle,
    label: 'Pitfall',
    box: 'border-pitfall/40 bg-pitfall-soft',
    accent: 'text-pitfall',
  },
} as const;

interface CalloutProps {
  variant: CalloutVariant;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Callout({ variant, title, children, className }: CalloutProps) {
  const { icon: Icon, label, box, accent } = VARIANTS[variant];

  return (
    <div className={cn('rounded-lg border p-3.5', box, className)}>
      <div className="flex items-center gap-2">
        {/* LEARN: `Icon` is capitalized on purpose. Written <icon />, React
            would treat it as an unknown HTML tag and render nothing. Lowercase
            means "DOM element", capitalized means "component". */}
        <Icon className={cn('h-4 w-4 shrink-0', accent)} aria-hidden="true" />
        <span className={cn('text-xs font-semibold uppercase tracking-wide', accent)}>{label}</span>
      </div>
      <p className="mt-1.5 text-sm font-medium text-text">{title}</p>
      <div className="mt-1 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}
