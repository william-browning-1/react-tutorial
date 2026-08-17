import { PRODUCTS } from './module4Data';
import type { Product } from '@/types';

/** Copy, code samples and the fake search API for Module 6 — Custom Hooks. */

/**
 * The search endpoint the composed demo talks to.
 *
 * Defined at MODULE SCOPE on purpose: `useFetch` puts its `fetcher` in a
 * dependency array, so an inline arrow defined in a component would change
 * identity every render and refetch forever. Module scope is the simplest way
 * to guarantee a stable identity — no useCallback needed.
 */
export function searchProducts(query: string): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (query.toLowerCase() === 'fail') {
        reject(new Error('500 — search backend unavailable'));
        return;
      }
      const q = query.trim().toLowerCase();
      resolve(PRODUCTS.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 6));
    }, 400);
  });
}

/** Storage key for the persisted demo. Shared with the reset button. */
export const NOTES_STORAGE_KEY = 'sandbox-module6-notes';

/* -------------------------------------------------------------------------
 * Before / after pairs. The line counts shown in the UI are computed from
 * these strings at render time, so they can never drift out of sync with the
 * code actually on screen.
 * ---------------------------------------------------------------------- */

export interface BeforeAfter {
  id: string;
  title: string;
  /** What the hook actually buys you, beyond fewer lines. */
  realWin: string;
  before: string;
  after: string;
}

export const COMPARISONS: BeforeAfter[] = [
  {
    id: 'localstorage',
    title: 'Persisting state',
    realWin:
      'The try/catch is the part people skip. Safari private mode throws on read, quota errors throw on write, and stale JSON from an older release throws on parse — each one crashes the component if unhandled.',
    before: `function Notes() {
  const [notes, setNotes] = useState(() => {
    try {
      const raw = localStorage.getItem('notes');
      return raw === null ? '' : JSON.parse(raw);
    } catch {
      return '';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('notes', JSON.stringify(notes));
    } catch {
      // quota exceeded / private mode
    }
  }, [notes]);

  return <textarea value={notes}
    onChange={e => setNotes(e.target.value)} />;
}`,
    after: `function Notes() {
  const [notes, setNotes] = useLocalStorage('notes', '');

  return <textarea value={notes}
    onChange={e => setNotes(e.target.value)} />;
}`,
  },
  {
    id: 'debounce',
    title: 'Debouncing input',
    realWin:
      'Written inline, the clearTimeout is easy to omit — and without it the code still "works", just firing a request per keystroke a moment late. The bug is invisible until you watch the network tab.',
    before: `function Search() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const id = setTimeout(() => {
      setDebounced(query);
    }, 300);

    return () => clearTimeout(id);
  }, [query]);

  // ...then use \`debounced\` to fetch
}`,
    after: `function Search() {
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 300);

  // ...then use \`debounced\` to fetch
}`,
  },
  {
    id: 'fetch',
    title: 'Fetching data',
    realWin:
      'The `ignore` flag is the line that separates working code from code with an intermittent bug. Extracted once, every screen in the app gets the race guard for free instead of each one re-deriving it.',
    before: `function Results({ query }) {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!query) { setStatus('idle'); return; }

    let ignore = false;
    setStatus('loading');
    setError(null);

    search(query).then(
      result => {
        if (ignore) return;
        setData(result);
        setStatus('success');
      },
      err => {
        if (ignore) return;
        setError(err.message);
        setStatus('error');
      }
    );

    return () => { ignore = true; };
  }, [query]);

  // ...render three branches
}`,
    after: `function Results({ query }) {
  const { data, status, error } = useFetch(
    query || null,
    search
  );

  // ...render three branches
}`,
  },
];

export const COMPOSED_CODE = `// Three hooks, one search box. Each hook knows
// nothing about the others — they compose because
// they are plain functions passing plain values.
function SearchBox() {
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useLocalStorage('recent', []);

  // Wait until typing stops...
  const debounced = useDebounce(query, 400);

  // ...then fetch, with the race guard built in.
  const { data, status, error } = useFetch(
    debounced.trim() ? debounced : null,
    searchProducts
  );

  return ( /* ...three branches + recent list */ );
}`;

export const RULES_CODE = `// A custom hook is a function that:
//   1. has a name starting with "use"
//   2. calls at least one other hook
// That is the whole definition.

// It obeys the same rules as any hook: top level
// only, never inside a condition or a loop.
function useThing() {
  if (someCondition) {
    const [x] = useState(0);   // WRONG
  }
}

// Two components calling the same hook get
// completely SEPARATE state. Hooks share logic,
// never data — that is what context is for.
function A() { const [n, setN] = useCounter(); }
function B() { const [n, setN] = useCounter(); }
// A's n and B's n are unrelated.

// Return whatever shape reads best at the call
// site. Array for useState-likes (callers rename
// freely), object once there are more than two.
return [value, setValue];              // pair
return { data, status, error, refetch }; // record`;

export const RECAP_QUESTIONS = [
  'What are the only two requirements for something to be a custom hook?',
  'Two components call the same custom hook. Do they share state?',
  'Why must the `fetcher` passed to useFetch be identity-stable?',
  'In useDebounce, what breaks if you delete the cleanup function?',
  'When should a hook return an array, and when an object?',
  'What does extracting a hook buy you beyond fewer lines of code?',
];
