import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Search } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { useFetch } from '@/hooks/useFetch';
import { useRenderCount } from '@/hooks/useRenderCount';
import { RenderHighlight } from '@/components/ui/RenderHighlight';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Slider } from '@/components/ui/Slider';
import { ControlRow } from '@/components/ui/ControlRow';
import { COMPOSED_CODE, searchProducts } from '@/config/module6Data';
import type { Product } from '@/types';
import { cn } from '@/utils/cn';

/**
 * ComposedSearch — three custom hooks in one component.
 *
 * CONCEPT: hooks compose because they are ordinary functions handing plain
 * values to one another. `useDebounce` has never heard of `useFetch`; it just
 * returns a string, which happens to be what useFetch wants as a key. No
 * plugin system, no registration, no shared base type.
 *
 * The keystroke/request counters below make the saving concrete: type a word
 * and compare how many characters you typed against how many requests
 * actually went out.
 */
export function ComposedSearch() {
  const [query, setQuery] = useState('');
  const [delay, setDelay] = useState(400);

  const debounced = useDebounce(query, delay);

  /**
   * LEARN: `searchProducts` is imported from a config module, so its identity
   * is fixed for the lifetime of the app. Writing
   * `useFetch(key, (q) => searchProducts(q))` instead would create a new
   * function every render, change useFetch's dependency array every render,
   * and refetch forever.
   */
  const { data, status, error, refetch } = useFetch<Product[]>(
    debounced.trim() ? debounced.trim() : null,
    searchProducts,
  );

  // Counters, for the "what did debouncing actually save" readout.
  const keystrokes = useRef(0);
  const [requests, setRequests] = useState(0);

  useEffect(() => {
    if (debounced.trim()) setRequests((r) => r + 1);
  }, [debounced]);

  const renders = useRenderCount();
  const saved = Math.max(0, keystrokes.current - requests);

  return (
    <div className="space-y-4">
      <RenderHighlight count={renders} label="ComposedSearch">
        <div className="grid gap-4 rounded-xl border border-border bg-surface p-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label
                htmlFor="search-field"
                className="text-xs font-semibold uppercase tracking-wide text-muted"
              >
                Search products
              </label>
              <div className="relative mt-2">
                <Search
                  className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="search-field"
                  type="text"
                  value={query}
                  onChange={(e) => {
                    keystrokes.current += 1;
                    setQuery(e.target.value);
                  }}
                  placeholder="try: aurora, vertex, or 'fail'"
                  className="w-full rounded-md border border-border bg-surface py-2 pl-8 pr-2.5 text-sm text-text placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                />
              </div>
            </div>

            <ControlRow
              label="debounce delay"
              value={`{${delay}}`}
              hint="Drag to 0 and every keystroke fires a request."
            >
              <Slider
                label="Debounce delay in milliseconds"
                value={delay}
                onChange={setDelay}
                min={0}
                max={1000}
                step={100}
              />
            </ControlRow>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-border p-2">
                <p className="font-mono text-lg font-semibold tabular-nums text-text">
                  {keystrokes.current}
                </p>
                <p className="text-[11px] text-muted">keystrokes</p>
              </div>
              <div className="rounded-lg border border-border p-2">
                <p className="font-mono text-lg font-semibold tabular-nums text-text">{requests}</p>
                <p className="text-[11px] text-muted">requests</p>
              </div>
              <div className="rounded-lg border border-learn/40 bg-learn-soft p-2">
                <p className="font-mono text-lg font-semibold tabular-nums text-learn">{saved}</p>
                <p className="text-[11px] text-muted">avoided</p>
              </div>
            </div>

            <p className="font-mono text-[11px] text-muted">
              query = "{query}" → debounced = "{debounced}"
            </p>
          </div>

          <div className="rounded-lg border border-border p-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'text-xs font-semibold uppercase tracking-wide',
                  status === 'error'
                    ? 'text-pitfall'
                    : status === 'success'
                      ? 'text-learn'
                      : 'text-muted',
                )}
              >
                {status}
              </span>
              {status === 'loading' && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" aria-hidden="true" />
              )}
              {status === 'success' && (
                <CheckCircle2 className="h-3.5 w-3.5 text-learn" aria-hidden="true" />
              )}
              {status === 'error' && (
                <AlertCircle className="h-3.5 w-3.5 text-pitfall" aria-hidden="true" />
              )}

              {status === 'error' && (
                <button
                  type="button"
                  onClick={refetch}
                  className="ml-auto rounded-md border border-border px-2 py-0.5 text-xs text-muted hover:border-accent hover:text-accent"
                >
                  retry
                </button>
              )}
            </div>

            {status === 'idle' && (
              <p className="mt-3 text-sm text-muted">Type to search. An empty box fires nothing.</p>
            )}

            {status === 'error' && (
              <p className="mt-3 font-mono text-xs text-pitfall">{error}</p>
            )}

            {status === 'success' && data && (
              <ul className="mt-3 space-y-1">
                {data.length === 0 && <li className="text-sm text-muted">No matches.</li>}
                {data.map((p) => (
                  <li key={p.id} className="truncate font-mono text-xs text-text">
                    {p.name} <span className="text-muted">· {p.rating}★</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </RenderHighlight>

      <CodeBlock code={COMPOSED_CODE} filename="three hooks, one component" />

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="Composition needs no machinery">
          <code className="font-mono text-xs">useDebounce</code> returns a string;{' '}
          <code className="font-mono text-xs">useFetch</code> takes a string. That is the entire
          integration. Hooks compose the way functions compose, because that is all they are.
        </Callout>

        <Callout variant="pitfall" title="The fetcher must be stable">
          <code className="font-mono text-xs">searchProducts</code> lives at module scope. Pass an
          inline arrow instead and useFetch's dependency array changes every render, refetching in
          a loop — Module 4's identity rule, one last time.
        </Callout>
      </div>

      <Callout variant="exercise" title="Watch the counters diverge">
        Type a six-letter word at the default 400ms: six keystrokes, one request. Now drag the
        delay to 0 and retype it — six keystrokes, six requests, and the “avoided” counter stops
        moving. That gap is the hook earning its place.
      </Callout>
    </div>
  );
}
