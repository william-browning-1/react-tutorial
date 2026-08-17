import { useCallback, useEffect, useState } from 'react';
import type { FetchStatus } from '@/types';

/**
 * useFetch — Module 3's fetching effect, extracted once and reused.
 *
 * CONCEPT: this is the payoff of the whole course. Every component that loads
 * data needs the same four pieces of state, the same race guard, and the same
 * three-branch render. Written inline that is ~30 lines per component, and the
 * race guard is the line everyone forgets. Extracted, it is one call.
 *
 * PITFALL: `fetcher` is in the effect's dependency array, so it must be
 * identity-stable — defined at module scope, or wrapped in useCallback by the
 * caller. Pass an inline arrow and this hook refetches on every render, which
 * is Module 4's referential-equality rule biting in a new place.
 *
 * A `key` of null means "nothing to fetch yet", which is what lets a search
 * box avoid firing a request for the empty string.
 */
export function useFetch<T>(key: string | null, fetcher: (key: string) => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<FetchStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  // Bumping this re-runs the effect without changing the key.
  const [attempt, setAttempt] = useState(0);
  const refetch = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    if (key === null) {
      setStatus('idle');
      setData(null);
      setError(null);
      return;
    }

    // The race guard from Module 3, now written exactly once for the whole app.
    let ignore = false;

    setStatus('loading');
    setError(null);

    fetcher(key).then(
      (result) => {
        if (ignore) return;
        setData(result);
        setStatus('success');
      },
      (err: Error) => {
        if (ignore) return;
        setError(err.message);
        setStatus('error');
      },
    );

    return () => {
      ignore = true;
    };
  }, [key, fetcher, attempt]);

  return { data, status, error, refetch };
}
