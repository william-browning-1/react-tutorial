import { useCallback, useEffect, useState } from 'react';

/**
 * useLocalStorage — useState that survives a page reload.
 *
 * CONCEPT: a custom hook is just a function whose name starts with `use` and
 * which calls other hooks. There is no registration, no base class, no React
 * API involved. The naming convention is what tells React's lint rules to
 * enforce the rules of hooks inside it.
 *
 * What makes this one worth extracting is not that it is clever — it is that
 * the alternative is the same twelve lines of try/catch and JSON handling
 * copied into every component that needs to remember something.
 *
 * Uses every idea from earlier modules at once:
 *   - Module 2: lazy initialiser, updater form, immutable updates
 *   - Module 3: a subscription with a cleanup function
 *   - Module 4: useCallback so the returned setter is identity-stable
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  /**
   * LEARN: the lazy initialiser matters more than usual here. Passing
   * `useState(readStorage())` would hit localStorage — a synchronous disk
   * read — on every single render and throw the result away every time but
   * the first.
   */
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? initialValue : (JSON.parse(stored) as T);
    } catch {
      // PITFALL: three separate things can throw here — Safari private mode
      // denies access entirely, the quota can be exceeded, and stored JSON can
      // be corrupt from an older version of your own code. Falling back to the
      // initial value is almost always better than crashing the component.
      return initialValue;
    }
  });

  // Identity-stable so it is safe to put in a dependency array downstream.
  const setStoredValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        // Supporting the updater form is what makes this a drop-in replacement
        // for useState rather than a lookalike with a subtly different API.
        const resolved = next instanceof Function ? next(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Storage failed — keep the in-memory value so the UI still works.
        }
        return resolved;
      });
    },
    [key],
  );

  const remove = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    setValue(initialValue);
    // `initialValue` is intentionally omitted from the deps: callers routinely
    // pass an object literal, which would change identity every render and
    // make this callback useless. We only ever want the first one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  /**
   * Keeps multiple tabs in sync. The `storage` event fires in *other* tabs
   * when this one writes — never in the tab that made the change.
   *
   * This is a Module 3 subscription in miniature: add the listener, and return
   * a cleanup that removes the very same function reference.
   */
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      try {
        setValue(e.newValue === null ? initialValue : (JSON.parse(e.newValue) as T));
      } catch {
        /* ignore malformed payloads from other tabs */
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // Same reasoning as above — only `key` should re-subscribe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // EXERCISE: open this page in two tabs side by side and change the value in
  // one. The other updates without a reload — that is the storage listener.
  return [value, setStoredValue, remove] as const;
}
