import { useEffect, useRef } from 'react';

/**
 * useChangedKeys — which of these values lost identity since the last render?
 *
 * CONCEPT: this is the whole of Module 4 in one hook. React.memo, useMemo and
 * useCallback all rest on the same comparison — `Object.is(previous, next)` —
 * and this returns exactly the keys where that comparison came back false.
 *
 * Point it at a component's props and it tells you *why* the component
 * re-rendered, which is the question the render badge alone cannot answer.
 *
 * LEARN: the previous values are recorded in an **effect**, not during render.
 * That detail is not cosmetic. Writing `prev.current = values` in the render
 * body would break under StrictMode, which calls each component twice in dev:
 * the first pass would record the new values, and the second pass would then
 * compare them against themselves and report that nothing ever changes.
 * Updating after commit means both passes compare against the same baseline.
 */
export function useChangedKeys<T extends Record<string, unknown>>(values: T) {
  const previous = useRef<T | null>(null);

  const isFirstRender = previous.current === null;

  const changed: string[] = isFirstRender
    ? []
    : Object.keys(values).filter((key) => !Object.is(previous.current![key], values[key]));

  // No dependency array: record the baseline after every committed render.
  // Safe because this sets a ref rather than state, so it cannot loop.
  useEffect(() => {
    previous.current = values;
  });

  return { changed, isFirstRender };
}
