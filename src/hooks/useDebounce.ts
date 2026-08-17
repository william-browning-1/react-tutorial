import { useEffect, useState } from 'react';

/**
 * useDebounce — the value, but only after it stops changing.
 *
 * CONCEPT: this is the smallest useful custom hook in the app, and it is worth
 * reading closely because the cleanup is doing all the work.
 *
 * Every time `value` changes, the effect schedules a timeout. But before
 * running the new effect React runs the *previous* cleanup, which cancels the
 * timeout that was already pending. Type ten characters quickly and you
 * schedule ten timeouts and cancel nine of them — only the last one survives
 * long enough to fire.
 *
 * That is the entire debounce algorithm, expressed as "set up, tear down".
 * Without the cleanup this hook would not debounce at all; it would just
 * deliver every value late.
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);

    // Cancels the pending timeout from the previous run — see above.
    return () => window.clearTimeout(id);

    // EXERCISE: delete the return line. The search box below fires a request
    // for every keystroke again, each one just arriving `delayMs` late. The
    // cleanup is not tidy-up here; it is the feature.
  }, [value, delayMs]);

  return debounced;
}
