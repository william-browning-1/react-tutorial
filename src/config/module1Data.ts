import type { DemoCardProps, PropRow } from '@/types';

/**
 * Content for Module 1. Kept out of the components so the lesson text can be
 * edited without touching JSX.
 *
 * The two build* functions below are the heart of the "Raw JSX vs. Compiled"
 * panel: they take the live prop values from the playground and render the
 * exact source a developer would have written, plus what Babel turns it into.
 * Because they read live state, toggling a switch visibly rewrites both.
 */

/** The child element the playground card renders. Fixed, so the lesson stays focused. */
export const PLAYGROUND_CHILD = '<p>Ship it before Friday.</p>';

/** Everything the props table needs to explain each prop. */
export const PROP_DOCS: Omit<PropRow, 'value'>[] = [
  {
    name: 'title',
    type: 'string',
    required: true,
    description: 'Required — no sensible default exists for a card’s own title.',
  },
  {
    name: 'theme',
    type: "'indigo' | 'emerald' | 'amber' | 'rose'",
    required: true,
    description: 'A union type, not string. TypeScript rejects theme="purple" before it ever runs.',
  },
  {
    name: 'elevation',
    type: 'number',
    required: true,
    description: 'Numbers go in braces in JSX. elevation="2" would pass the string "2".',
  },
  {
    name: 'isPinned',
    type: 'boolean',
    required: true,
    description: 'Writing isPinned with no value is shorthand for isPinned={true}.',
  },
  {
    name: 'showFooter',
    type: 'boolean',
    required: true,
    description: 'There is no shorthand for false — it must be written as {false}.',
  },
  {
    name: 'badgeCount',
    type: 'number | undefined',
    required: false,
    description: 'Optional. When undefined the prop vanishes from the JSX entirely.',
  },
  {
    name: 'children',
    type: 'ReactNode',
    required: false,
    description: 'Not written as an attribute — it is whatever sits between the tags.',
  },
];

/**
 * Formats one prop as it would appear inside a JSX opening tag.
 * Returns null when the prop should be omitted from the output.
 */
function formatJsxProp(name: string, value: unknown): string | null {
  if (value === undefined) return null;
  if (typeof value === 'string') return `${name}="${value}"`;
  // The `true` shorthand: <DemoCard isPinned /> not <DemoCard isPinned={true} />
  if (value === true) return name;
  return `${name}={${String(value)}}`;
}

/** Builds the JSX a developer would write for the current playground state. */
export function buildJsxSource(props: DemoCardProps): string {
  const attrs = [
    formatJsxProp('title', props.title),
    formatJsxProp('theme', props.theme),
    formatJsxProp('elevation', props.elevation),
    formatJsxProp('isPinned', props.isPinned),
    formatJsxProp('showFooter', props.showFooter),
    formatJsxProp('badgeCount', props.badgeCount),
  ].filter((a): a is string => a !== null);

  return [
    '<DemoCard',
    ...attrs.map((a) => `  ${a}`),
    '>',
    `  ${PLAYGROUND_CHILD}`,
    '</DemoCard>',
  ].join('\n');
}

/** Formats one prop as it appears in the compiled props object. */
function formatCompiledProp(name: string, value: unknown): string | null {
  if (value === undefined) return null;
  if (typeof value === 'string') return `${name}: "${value}"`;
  return `${name}: ${String(value)}`;
}

/**
 * Builds the React.createElement call the JSX above compiles down to.
 *
 * The point of showing this: JSX is not a template language and it is not part
 * of JavaScript. It is syntax sugar for plain function calls, and every rule
 * that looks arbitrary in JSX has an obvious reason once you see the call.
 */
export function buildCompiledSource(props: DemoCardProps): string {
  const entries = [
    formatCompiledProp('title', props.title),
    formatCompiledProp('theme', props.theme),
    formatCompiledProp('elevation', props.elevation),
    formatCompiledProp('isPinned', props.isPinned),
    formatCompiledProp('showFooter', props.showFooter),
    formatCompiledProp('badgeCount', props.badgeCount),
  ].filter((e): e is string => e !== null);

  return [
    'React.createElement(',
    '  DemoCard,',
    '  {',
    ...entries.map((e) => `    ${e},`),
    '  },',
    '  React.createElement("p", null, "Ship it before Friday.")',
    ')',
  ].join('\n');
}

/** The three composition variants demonstrated in the children panel. */
export interface ChildrenVariant {
  id: string;
  label: string;
  jsx: string;
  explanation: string;
}

export const CHILDREN_VARIANTS: ChildrenVariant[] = [
  {
    id: 'text',
    label: 'A plain string',
    jsx: '<DemoCard title="Text child">\n  Just some text.\n</DemoCard>',
    explanation:
      'children is the string "Just some text." — React renders strings and numbers directly.',
  },
  {
    id: 'elements',
    label: 'Multiple elements',
    jsx: '<DemoCard title="Element children">\n  <p>First paragraph.</p>\n  <p>Second paragraph.</p>\n</DemoCard>',
    explanation:
      'With more than one child, children becomes an array. This is why React needs key props on lists.',
  },
  {
    id: 'none',
    label: 'No children at all',
    jsx: '<DemoCard title="Empty" />',
    explanation:
      'children is undefined, so the card falls back to its placeholder. Always design for the empty case.',
  },
];

/** The real source of DemoCard, shown so the learner can read what they are driving. */
export const DEMO_CARD_SOURCE = `interface DemoCardProps {
  title: string;
  theme: 'indigo' | 'emerald' | 'amber' | 'rose';
  elevation: number;
  isPinned: boolean;
  showFooter: boolean;
  badgeCount?: number;
  children?: ReactNode;
}

function DemoCard({ title, theme, badgeCount, children }: DemoCardProps) {
  return (
    <article>
      <h3>{title}</h3>
      {badgeCount !== undefined && <span>{badgeCount}</span>}
      {children ?? <p>This card has no children.</p>}
    </article>
  );
}`;
