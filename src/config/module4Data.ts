import type { Product } from '@/types';

/**
 * Fixtures and copy for Module 4 — Performance & Optimization.
 *
 * The expensive work below is artificial on purpose. A real slow filter is
 * slow for boring reasons (a huge payload, a bad data structure, a regex in a
 * loop) and those reasons would distract from the lesson, which is about when
 * React recomputes, not about how to write a fast filter.
 */

const CATEGORIES = ['Keyboards', 'Displays', 'Audio', 'Cameras', 'Storage', 'Desks'] as const;
const ADJECTIVES = ['Compact', 'Studio', 'Nomad', 'Aurora', 'Vertex', 'Lumen', 'Onyx', 'Drift'];
const NOUNS = ['Pro', 'Mini', 'Max', 'Edge', 'Core', 'Vault', 'Beam', 'Halo'];

/** Big enough that the work is measurable, small enough to stay interactive. */
export const DATASET_SIZE = 4000;

/**
 * How many wasted iterations to burn per item. Tuned so a full pass takes
 * roughly 30–60ms on a normal laptop — slow enough to feel, fast enough that
 * the page stays usable when the memo is switched off.
 */
export const WORK_PER_ITEM = 700;

/** Built once, at module load. Regenerating this per render would itself be a bug. */
export const PRODUCTS: Product[] = Array.from({ length: DATASET_SIZE }, (_, i) => ({
  id: i,
  name: `${ADJECTIVES[i % ADJECTIVES.length]} ${NOUNS[(i >> 3) % NOUNS.length]} ${i}`,
  category: CATEGORIES[i % CATEGORIES.length],
  price: 20 + ((i * 37) % 480),
  rating: Number((1 + ((i * 13) % 40) / 10).toFixed(1)),
}));

/**
 * Burns CPU without being optimised away.
 *
 * PITFALL: an empty loop is not reliable here — engines happily delete work
 * whose result nobody reads. Accumulating into a value that is returned keeps
 * the loop alive.
 */
function burnCycles(iterations: number): number {
  let acc = 0;
  for (let i = 0; i < iterations; i++) {
    acc += Math.sqrt(i) % 3;
  }
  return acc;
}

export interface FilterArgs {
  query: string;
  minRating: number;
  category: string;
}

/** The deliberately expensive filter the memo demo is built around. */
export function filterProducts(products: Product[], args: FilterArgs): Product[] {
  const q = args.query.trim().toLowerCase();

  return products.filter((p) => {
    // The artificial cost. In a real app this would be genuine work —
    // scoring, formatting, geometry — not a busy loop.
    burnCycles(WORK_PER_ITEM);

    if (args.category !== 'All' && p.category !== args.category) return false;
    if (p.rating < args.minRating) return false;
    if (q && !p.name.toLowerCase().includes(q)) return false;
    return true;
  });
}

export const CATEGORY_OPTIONS = ['All', ...CATEGORIES] as const;

/* -------------------------------------------------------------------------
 * Code samples
 * ---------------------------------------------------------------------- */

export const MEMO_COMPARISON = `// Recomputed on EVERY render — including renders
// that had nothing to do with the list.
const visible = filterProducts(products, { query, minRating });

// Recomputed only when something it reads changes.
// Every other render reuses the previous array.
const visible = useMemo(
  () => filterProducts(products, { query, minRating }),
  [products, query, minRating]
);`;

export const MEMO_BREAKS = `// React.memo does a SHALLOW compare of props.
const Child = memo(function Child({ onPing, config }) { ... });

// Both of these are brand new objects on every
// render of the parent, so the shallow compare
// always fails and memo never skips anything.
<Child onPing={() => ping(id)} config={{ theme: 'dark' }} />

// Stabilise them and memo can finally do its job.
const onPing = useCallback(() => ping(id), [id]);
const config = useMemo(() => ({ theme: 'dark' }), []);
<Child onPing={onPing} config={config} />`;

export const IDENTITY_TRUTHS = `// Primitives compare by value.
'react' === 'react'   // true
42 === 42             // true

// Everything else compares by reference.
{} === {}             // false
[] === []             // false
(() => {}) === (() => {})  // false

// Which means a fresh literal in a render body is
// a NEW value every single time, even though it
// looks identical in the source.
function Parent() {
  const config = { theme: 'dark' };  // new object per render
  return <Child config={config} />;  // memo compare fails
}

// React uses Object.is, not ===, but the rule is
// the same. Object.is only differs on NaN and -0.
Object.is(NaN, NaN)   // true  (=== says false)
Object.is(0, -0)      // false (=== says true)`;

export const PREMATURE = `// Not worth memoising. The comparison costs more
// than the addition it is guarding.
const total = useMemo(() => a + b, [a, b]);

// Not worth memoising. The child is not wrapped in
// memo, so it re-renders anyway and the useCallback
// achieves nothing but noise.
const onClick = useCallback(() => setOpen(true), []);
return <button onClick={onClick}>Open</button>;

// Worth memoising: expensive, and the result feeds
// a memoised child.
const rows = useMemo(() => buildRows(data), [data]);
return <MemoTable rows={rows} />;`;

export const RECAP_QUESTIONS = [
  'What comparison do React.memo, useMemo and useCallback all share?',
  'Why does React.memo often fail to stop a re-render, even when the data looks identical?',
  'What is the difference between useMemo and useCallback?',
  'Why is `useMemo(() => a + b, [a, b])` usually a bad trade?',
  'A memoised child still re-renders. What are the first two props you inspect?',
  'When is a re-render actually a performance problem, and when is it free?',
];
