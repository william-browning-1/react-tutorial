import { useRef } from 'react';

/**
 * useRenderCount — how many times this component instance has rendered.
 *
 * CONCEPT: `useRef` gives you a mutable box that survives re-renders. Unlike
 * state, changing `.current` does NOT trigger a re-render — which is exactly
 * what a render counter needs. Counting renders with useState would cause a
 * render, which would increment the count, which would cause a render, for
 * ever.
 *
 * PITFALL: incrementing during the render body is technically an impure
 * render, and React tells you so — in development, StrictMode deliberately
 * calls your component function twice to expose exactly this kind of thing.
 * So in `npm run dev` the number below climbs by 2 each time; in a production
 * build it climbs by 1. That is not a bug in this hook, it is React proving
 * your render function has a side effect.
 *
 * We accept it here because the whole point is to make renders visible, and
 * the doubling is itself worth seeing.
 *
 * EXERCISE: move the increment into a `useEffect` with no dependency array.
 * The count now tracks *commits* rather than render calls, and stops doubling
 * on updates. Which number you want depends on the question you are asking.
 */
export function useRenderCount(): number {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}
