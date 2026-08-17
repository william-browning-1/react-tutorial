/**
 * Content for Module 2 — State Management.
 *
 * Snippets live here rather than inline in JSX so the lesson text can be
 * edited without touching component code, matching module1Data.ts.
 */

/** The state-bearing core of Counter.tsx, with the styling stripped out. */
export const COUNTER_SOURCE = `function Counter({ label, initial = 0, step = 1 }: CounterProps) {
  // One call. Returns [current value, function to request a new one].
  const [count, setCount] = useState(initial);

  return (
    <div>
      <span>{label}</span>
      <p>{count}</p>

      {/* Updater form: receives the pending value, not this render's snapshot */}
      <button onClick={() => setCount(c => c - step)}>-</button>
      <button onClick={() => setCount(c => c + step)}>+</button>

      {/* Plain value is fine — the new state does not depend on the old */}
      <button onClick={() => setCount(initial)}>reset</button>
    </div>
  );
}`;

/** The batching trap. */
export const BATCHING_DIRECT = `// count is 0 during this render, and stays 0
// for the whole function. All three lines
// compute 0 + 1.
const bump = () => {
  setCount(count + 1);  // schedules 1
  setCount(count + 1);  // schedules 1
  setCount(count + 1);  // schedules 1
};
// Result: 1`;

/** The fix. */
export const BATCHING_UPDATER = `// Each updater receives the pending value,
// so they chain: 0 -> 1 -> 2 -> 3.
const bump = () => {
  setCount(c => c + 1);  // 0 -> 1
  setCount(c => c + 1);  // 1 -> 2
  setCount(c => c + 1);  // 2 -> 3
};
// Result: 3`;

/** Shown in the "what re-renders" recap. */
export const RERENDER_RULES = `// React re-renders a component when:
//   1. its own state changed
//   2. its props changed (because the parent re-rendered)
//   3. a context it consumes changed
//
// It does NOT re-render because:
//   - a variable outside state changed
//   - you mutated an object already in state
//   - a sibling component's state changed`;

/** The lazy-initializer lesson, shown beside the form. */
export const LAZY_INIT = `// Runs buildInitialState() on EVERY render,
// then throws the result away every time but
// the first.
const [state, setState] = useState(buildInitialState());

// Runs it once, on mount. Note: no parentheses
// — you pass the function, React calls it.
const [state, setState] = useState(buildInitialState);`;

/** One-line answers for the module recap. */
export const RECAP_QUESTIONS = [
  'Why do three setCount(count + 1) calls only add 1?',
  'What is the difference between setCount(5) and setCount(c => 5)?',
  'Why does mutating an object in state fail to update the screen?',
  'Two <Counter /> elements on a page — how many count values exist?',
  'Why must a controlled input always have both value and onChange?',
  'What does changing a component’s key do to its state?',
];
