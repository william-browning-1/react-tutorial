# React Learning Sandbox

An interactive, self-guided React workshop for beginner-to-intermediate developers who learn by doing — and by breaking things.

Most React tutorials show you working code. This one is built so you can watch React's behaviour happen: render counters that climb, effects that log their own cleanup, a memoised component that visibly stops re-rendering, a timer leak whose tick rate accelerates in front of you.

---

## The idea: two channels, one lesson

The app teaches through **two channels at once**, and both are meant to be read.

**1. The on-screen UI.** Live demos with sliders, toggles and controls. Render badges on components. A stopwatch on an expensive filter. A timeline of effect mounts and cleanups. Change something and see what React actually does.

**2. The source code itself.** Every component under `src/` is heavily annotated. The file you are reading *is* the lesson — the UI is there to prove that what the comments claim is true.

Because of that second point, **reading the source is not optional**. If you only click through the UI you get about half of it.

---

## Quick start

Requires **Node 20.19+ or 22.12+** (Vite 8's requirement).

```bash
git clone https://github.com/william-browning-1/react-tutorial.git
cd react-tutorial
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`). The app redirects to Module 1 automatically.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) then build to `dist/` |
| `npm run lint` | Lint with oxlint |
| `npm run preview` | Serve the production build locally |

There is no test runner. **`npm run build` is the correctness gate** — it runs a full TypeScript project build, so a type error fails the build.

---

## How to work through it

Open the app and the repo side by side. For each module:

1. **Play with the demo first.** Move every control. Form a guess about what will happen before you click.
2. **Open the matching files** in `src/components/moduleN/` and read the annotations.
3. **Do the exercises.** They are the part that makes it stick.

### The annotation conventions

Every file uses four markers. Search the repo for them:

| Marker | Meaning |
| --- | --- |
| `CONCEPT:` | JSDoc header — what React idea this file demonstrates, and when to use it |
| `// LEARN:` | A non-obvious behaviour worth understanding (state identity, closures, key semantics) |
| `// PITFALL:` | A trap that produces a bug you will not notice locally |
| `// EXERCISE:` | A concrete challenge — predict what happens, then make the change and check |

```bash
# List every exercise in the codebase
grep -rn "EXERCISE:" src/
```

Exercises are designed to be safe: breaking one produces a visible effect or a TypeScript error, never a blank screen. Use `git diff` to see what you changed and `git checkout .` to undo it.

---

## The modules

| # | Module | What it covers | Standout demo |
| --- | --- | --- | --- |
| 1 | **Components, JSX & Props** | Components as functions, props, `children`, composition | Live prop playground with a "Raw JSX vs. Compiled" view that rewrites itself as you change props |
| 2 | **State Management** | `useState`, re-renders, batching, controlled inputs | Three counters proving state is per-instance; the snapshot trap where three `+1` calls add 1 |
| 3 | **Side Effects** | `useEffect`, dependency arrays, cleanup | A fetch race condition you can toggle on, and a timer leak whose tick rate climbs with every remount |
| 4 | **Performance** | `useMemo`, `useCallback`, `React.memo` | A 4,000-item filter with a millisecond stopwatch; badges that report *why* a component re-rendered |
| 5 | **Context API** | `createContext`, `useContext`, providers | A 5-level component tree viewer marking consumers vs. pass-through nodes, beside the prop-drilled equivalent |
| 6 | **Custom Hooks** | Writing and composing your own hooks | `useDebounce` + `useFetch` in one search box, with before/after line counts |

Each module ends with a set of questions. If any feel shaky, that panel is worth a second pass.

---

## Reusable hooks

`src/hooks/` holds hooks written to production shape, not demo toys. They are simultaneously the lesson and the "after" half of Module 6's comparison, so they are safe to lift into your own projects:

| Hook | Purpose |
| --- | --- |
| `useLocalStorage` | `useState` that survives a reload, syncs across tabs, and handles the three ways storage can throw |
| `useDebounce` | A value, delivered only after it stops changing |
| `useFetch` | Loading / success / error state with the race-condition guard built in |
| `useRenderCount` | How many times this component instance has rendered |
| `useChangedKeys` | Which values lost referential identity since the last render — answers "why did this re-render?" |
| `useEffectLog` | Collects timestamped lifecycle events for the effect timelines |

---

## Project structure

```
src/
  components/
    ui/          Reusable primitives (Panel, CodeBlock, Callout, Toggle, …)
    layout/      AppShell, Sidebar, TopBar, ThemeToggle
    module1..6/  Everything specific to each module
  config/
    modules.ts   The curriculum — drives the sidebar and routes
    moduleNData.ts   Lesson content and code samples, kept out of the JSX
  hooks/         The reusable hooks listed above
  context/       App-wide theme context
  pages/         One page component per module
  types/         Shared TypeScript interfaces
  utils/         cn() class merger, a dependency-free syntax highlighter
```

The curriculum is **config-driven**: `src/config/modules.ts` is the single source of truth for the sidebar, routes and metadata. Nothing hardcodes a module list.

---

## Tech stack

React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · react-router-dom v7 · lucide-react

Two notes for anyone extending it:

- **Tailwind v4 has no `tailwind.config.js`.** All configuration lives in `src/index.css`, including a `@custom-variant` that makes `dark:` follow a class rather than the OS setting, and an `@theme inline` block so the palette re-resolves when the theme changes.
- **Render badges climb by 2 in development.** `StrictMode` deliberately double-invokes every render to surface impure ones. A production build climbs by 1. This is called out on the pages themselves — it is not a bug.

`CLAUDE.md` documents the architecture and the non-obvious decisions in more depth.

---

## A note on the annotations

The comment density in this codebase is far higher than you should use in production work. That is deliberate — here the source *is* the teaching material. When you copy patterns out of it, take the code and leave most of the commentary behind.
