import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Hammer } from 'lucide-react';
import { getModule } from '@/config/modules';
import { Panel } from '@/components/ui/Panel';
import { NotFound } from './NotFound';

/**
 * ModulePlaceholder — the page for modules that are planned but not built.
 *
 * CONCEPT: `useParams()` reads the dynamic segment from the URL. For the route
 * "/module/:slug", visiting /module/state gives { slug: 'state' }.
 *
 * LEARN: the value is typed `string | undefined`, because React Router cannot
 * know at compile time which route rendered this component. Handle the
 * undefined case rather than reaching for a non-null assertion — here an
 * unknown slug simply falls through to the 404 page.
 */
export function ModulePlaceholder() {
  const { slug } = useParams();
  const mod = getModule(slug);

  if (!mod) return <NotFound />;

  const Icon = mod.icon;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
            Module {mod.order}
          </span>
          <h2 className="text-xl font-semibold text-text">{mod.title}</h2>
          <p className="mt-1 text-sm text-muted">{mod.subtitle}</p>
        </div>
      </div>

      <Panel
        title="Not built yet"
        description="This module is scaffolded in the curriculum but has no lesson content."
        action={
          <span className="flex items-center gap-1.5 rounded-full bg-exercise-soft px-2.5 py-1 text-xs font-medium text-exercise">
            <Hammer className="h-3 w-3" aria-hidden="true" />
            Planned
          </span>
        }
      >
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Concepts it will cover
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {mod.concepts.map((concept) => (
                <code
                  key={concept}
                  className="rounded-md bg-surface-2 px-2 py-1 font-mono text-xs text-accent"
                >
                  {concept}
                </code>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Planned demos
            </h3>
            <ul className="mt-2 space-y-1.5">
              {mod.plannedDemos.map((demo) => (
                <li key={demo} className="flex gap-2 text-sm leading-relaxed text-muted">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-border-strong" />
                  {demo}
                </li>
              ))}
            </ul>
          </div>

          <p className="border-t border-border pt-4 text-sm text-muted">
            To build it: flip <code className="font-mono text-xs">status</code> to{' '}
            <code className="font-mono text-xs">'ready'</code> in{' '}
            <code className="font-mono text-xs">src/config/modules.ts</code> and add a route in{' '}
            <code className="font-mono text-xs">src/App.tsx</code>.
          </p>
        </div>
      </Panel>

      <Link
        to="/module/jsx-props"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Module 1
      </Link>
    </div>
  );
}
