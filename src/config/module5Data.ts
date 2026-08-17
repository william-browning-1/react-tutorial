import type { DemoTheme } from '@/types';

/** Copy and code samples for Module 5 — Context API & Global State. */

export const THEME_OPTIONS = [
  { value: 'midnight', label: 'midnight' },
  { value: 'sunrise', label: 'sunrise' },
  { value: 'forest', label: 'forest' },
] as const satisfies readonly { value: DemoTheme; label: string }[];

export const DRILLED_CODE = `// Five components. Four of them do not care
// about \`theme\` at all — they just carry it.
function AppFrame({ theme }) {
  return <ContentArea theme={theme} />;
}
function ContentArea({ theme }) {
  return <Card theme={theme} />;
}
function Card({ theme }) {
  return <Toolbar theme={theme} />;
}
function Toolbar({ theme }) {
  return <Badge theme={theme} />;
}
function Badge({ theme }) {
  return <span>{theme}</span>;   // the only real use
}`;

export const CONTEXT_CODE = `// The four middle components vanish from the
// data flow entirely.
function AppFrame() {
  return <ContentArea />;
}
function ContentArea() {
  return <Card />;
}
function Card() {
  return <Toolbar />;
}
function Toolbar() {
  return <Badge />;
}
function Badge() {
  const { settings } = useSettings();
  return <span>{settings.theme}</span>;
}`;

export const PROVIDER_VALUE_TRAP = `// BROKEN: a new object on every provider render.
// Every consumer re-renders, even when no field
// actually changed.
<Ctx.Provider value={{ settings, setTheme }}>
  {children}
</Ctx.Provider>

// FIXED: same object until a dependency changes.
const value = useMemo(
  () => ({ settings, setTheme }),
  [settings, setTheme]
);
<Ctx.Provider value={value}>{children}</Ctx.Provider>`;

export const CHILDREN_AS_PROP = `// The tree is built INSIDE the provider, so the
// provider re-render recreates it and every
// pass-through node re-renders too.
function Provider() {
  const [settings, setSettings] = useState(...);
  return (
    <Ctx.Provider value={value}>
      <AppFrame />        {/* new element each render */}
    </Ctx.Provider>
  );
}

// The tree is built by the CALLER and passed in.
// \`children\` keeps its identity across the
// provider's re-renders, so React skips the
// whole subtree and only consumers re-render.
function Provider({ children }) {
  const [settings, setSettings] = useState(...);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

<Provider>
  <AppFrame />
</Provider>`;

export const SPLIT_CONTEXTS = `// One context: any change wakes every consumer,
// including components that only ever dispatch.
const AppContext = createContext({ settings, actions });

// Split by how often each part changes. The
// actions object never changes, so a component
// that only dispatches never re-renders.
const SettingsContext = createContext(settings);
const ActionsContext  = createContext(actions);

function Provider({ children }) {
  const [settings, setSettings] = useState(...);

  // Stable for the life of the provider.
  const actions = useMemo(() => ({
    setTheme: (t) => setSettings(s => ({ ...s, theme: t })),
  }), []);

  return (
    <ActionsContext.Provider value={actions}>
      <SettingsContext.Provider value={settings}>
        {children}
      </SettingsContext.Provider>
    </ActionsContext.Provider>
  );
}`;

export const NOT_A_STATE_MANAGER = `// Context is a transport, not a store. It has no
// selectors, no batching, no devtools, and no way
// to subscribe to part of a value.

// Fine for context: rarely-changing, app-wide.
theme, current user, locale, feature flags

// Painful for context: changes many times a
// second, or is read by hundreds of components.
form field values, cursor position, live cursor
feeds, anything animating

// For those, reach for state colocated in the
// component that owns it, or a library built for
// selective subscription (Zustand, Jotai, Redux
// Toolkit) — they all exist because context
// deliberately has no selector API.`;

export const RECAP_QUESTIONS = [
  'What problem does context actually solve — and which one does it NOT solve?',
  'A consumer reads only settings.theme. Why does it re-render when profile changes?',
  'Why does an inline object in `value` wake every consumer on every provider render?',
  'Why does passing the tree in as `children` stop pass-through nodes re-rendering?',
  'When does the default passed to createContext get used?',
  'Name a case where prop drilling is the better choice.',
];
