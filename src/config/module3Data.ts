import type { DemoUser } from '@/types';

/**
 * Content and fixtures for Module 3 — Side Effects.
 *
 * The "API" here is a promise and a setTimeout. That is deliberate: a real
 * endpoint would add network flakiness, CORS and auth to a lesson that is
 * about none of those things. The latencies are fixed so the race condition
 * is reproducible rather than occasional.
 */

export const DEMO_USERS: DemoUser[] = [
  { id: 1, name: 'Ada Lovelace', role: 'Analytical Engine', latencyMs: 900 },
  { id: 2, name: 'Grace Hopper', role: 'Compiler pioneer', latencyMs: 150 },
  { id: 3, name: 'Alan Turing', role: 'Computable numbers', latencyMs: 450 },
  // latencyMs of -1 is the sentinel for "always rejects" — it drives the
  // error-state branch of FetchDemo.
  { id: 4, name: 'Priya (offline)', role: 'Unreachable record', latencyMs: -1 },
];

/**
 * A fake network request.
 *
 * LEARN: it returns a promise that resolves *later*, which is the entire
 * source of difficulty with effects. By the time this settles, the component
 * may have re-rendered, been handed different props, or unmounted entirely.
 */
export function simulateFetch(userId: number): Promise<DemoUser> {
  const user = DEMO_USERS.find((u) => u.id === userId);

  return new Promise<DemoUser>((resolve, reject) => {
    if (!user) {
      reject(new Error(`404 — no user with id ${userId}`));
      return;
    }

    if (user.latencyMs === -1) {
      window.setTimeout(() => reject(new Error('503 — service unavailable')), 600);
      return;
    }

    window.setTimeout(() => resolve(user), user.latencyMs);
  });
}

/** The three dependency arrays, side by side. */
export const DEPS_COMPARISON = `// No array — after EVERY render.
// Combined with setState this is an infinite loop.
useEffect(() => {
  console.log('ran');
});

// Empty array — after the first render only.
// Cleanup runs when the component unmounts.
useEffect(() => {
  console.log('mounted');
  return () => console.log('unmounted');
}, []);

// Populated — whenever a listed value changes.
// Cleanup runs BEFORE the next effect, not after.
useEffect(() => {
  console.log('count is now', count);
  return () => console.log('tearing down', count);
}, [count]);`;

/** The ignore-flag pattern for async effects. */
export const FETCH_PATTERN = `useEffect(() => {
  // Fresh for every run of this effect.
  let ignore = false;

  setStatus('loading');

  fetchUser(userId).then(
    (data) => {
      // The request that started this effect is no longer
      // the one we care about — drop its answer.
      if (ignore) return;
      setUser(data);
      setStatus('success');
    },
    (err) => {
      if (ignore) return;
      setError(err.message);
      setStatus('error');
    }
  );

  // Runs before the next effect, and on unmount.
  return () => { ignore = true; };
}, [userId]);`;

/** Subscribe / unsubscribe. */
export const RESIZE_PATTERN = `useEffect(() => {
  // Named, so the same reference can be removed.
  const onResize = () => {
    setSize({ w: window.innerWidth, h: window.innerHeight });
  };

  window.addEventListener('resize', onResize);

  return () => {
    window.removeEventListener('resize', onResize);
  };
}, []);

// This removes NOTHING — two different function objects:
//   window.addEventListener('resize', () => sync());
//   window.removeEventListener('resize', () => sync());`;

/** The leaking interval. */
export const TIMER_PATTERN = `// Leaks: nothing ever clears this interval.
useEffect(() => {
  setInterval(() => setTicks(t => t + 1), 500);
}, []);

// Correct: the id is captured, and cleared on unmount.
useEffect(() => {
  const id = setInterval(() => setTicks(t => t + 1), 500);
  return () => clearInterval(id);
}, []);`;

/** Cases where reaching for useEffect is the wrong instinct. */
export const NOT_AN_EFFECT = `// Don't: derived state in an effect.
// Two renders, and the two values disagree in between.
const [total, setTotal] = useState(0);
useEffect(() => {
  setTotal(items.reduce((s, i) => s + i.price, 0));
}, [items]);

// Do: just calculate it during render.
const total = items.reduce((s, i) => s + i.price, 0);

// Don't: responding to a click in an effect.
useEffect(() => {
  if (submitted) sendAnalytics();
}, [submitted]);

// Do: put it in the event handler where it belongs.
const onSubmit = () => {
  sendAnalytics();
  setSubmitted(true);
};`;

/** One-line answers for the module recap. */
export const RECAP_QUESTIONS = [
  'When does an effect run relative to the browser painting the screen?',
  'What exactly does the dependency array compare, and how?',
  'When does a cleanup function run — on unmount only, or more often?',
  'Why does an effect with no dependency array plus setState hang the tab?',
  'Two requests are in flight and the slow one lands last. What goes wrong?',
  'Why does StrictMode mount your effect twice in development?',
  'Name two things that look like effects but belong in an event handler.',
];
