import { useState } from 'react';
import { TreeNode } from './TreeNode';
import { SettingsProvider } from './SettingsProvider';
import { useSettings } from './settings-context';
import { Callout } from '@/components/ui/Callout';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { ControlRow } from '@/components/ui/ControlRow';
import { Toggle } from '@/components/ui/Toggle';
import { Select } from '@/components/ui/Select';
import { PROVIDER_VALUE_TRAP, THEME_OPTIONS } from '@/config/module5Data';
import type { DemoTheme } from '@/types';

/**
 * DeepTree — the component tree viewer.
 *
 * Five levels of nesting between the provider and the components that
 * actually read it. Change any setting and watch how far the update travels:
 * the three consumers at the bottom re-render, and the four pass-through nodes
 * in between do not.
 */

/* ---------------------------------------------------------------------------
 * The three consumers. Each one reads a DIFFERENT slice of the same context —
 * and every one of them re-renders when ANY slice changes, because context has
 * no concept of selecting part of a value.
 * ------------------------------------------------------------------------ */

function ThemeBadge() {
  const { settings } = useSettings();
  return <TreeNode name="<ThemeBadge>" role="consumer" detail={`theme = "${settings.theme}"`} />;
}

function ProfileBadge() {
  const { settings } = useSettings();
  return (
    <TreeNode
      name="<ProfileBadge>"
      role="consumer"
      detail={`profile = { name: "${settings.profile.name}" }`}
    />
  );
}

function FlagsBadge() {
  const { settings } = useSettings();
  const active = Object.entries(settings.flags)
    .filter(([, on]) => on)
    .map(([k]) => k);
  return (
    <TreeNode
      name="<FlagsBadge>"
      role="consumer"
      detail={`flags = [${active.join(', ') || 'none'}]`}
    />
  );
}

/* ---------------------------------------------------------------------------
 * The pass-through chain. Not one of these calls useContext, and not one of
 * them takes a settings prop. That is the entire pitch for context.
 * ------------------------------------------------------------------------ */

function Toolbar() {
  return (
    <TreeNode name="<Toolbar>" role="passthrough" detail="depth 4 — knows nothing about settings">
      <ThemeBadge />
      <ProfileBadge />
      <FlagsBadge />
    </TreeNode>
  );
}

function Card() {
  return (
    <TreeNode name="<Card>" role="passthrough" detail="depth 3">
      <Toolbar />
    </TreeNode>
  );
}

function ContentArea() {
  return (
    <TreeNode name="<ContentArea>" role="passthrough" detail="depth 2">
      <Card />
    </TreeNode>
  );
}

function AppFrame() {
  return (
    <TreeNode name="<AppFrame>" role="passthrough" detail="depth 1">
      <ContentArea />
    </TreeNode>
  );
}

/**
 * The controls live INSIDE the provider (they need the setters) but are
 * rendered as part of the stable `children` element, so they are consumers
 * like any other.
 */
function SettingsControls() {
  const { settings, setTheme, setProfile, toggleFlag } = useSettings();

  return (
    <div className="divide-y divide-border">
      <ControlRow label="theme" value={`"${settings.theme}"`}>
        <Select
          label="Theme"
          value={settings.theme}
          options={THEME_OPTIONS}
          onChange={(next: DemoTheme) => setTheme(next)}
        />
      </ControlRow>

      <ControlRow label="profile.name" value={`"${settings.profile.name}"`}>
        <div className="flex gap-2">
          {['Ada', 'Grace', 'Alan'].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setProfile({ ...settings.profile, name })}
              className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {name}
            </button>
          ))}
        </div>
      </ControlRow>

      <ControlRow label="flags.beta" value={`{${settings.flags.beta}}`}>
        <Toggle
          label="Beta flag"
          checked={settings.flags.beta}
          onChange={() => toggleFlag('beta')}
        />
      </ControlRow>

      <ControlRow label="flags.analytics" value={`{${settings.flags.analytics}}`}>
        <Toggle
          label="Analytics flag"
          checked={settings.flags.analytics}
          onChange={() => toggleFlag('analytics')}
        />
      </ControlRow>
    </div>
  );
}

/**
 * The tree, built once and hoisted to module scope.
 *
 * LEARN: this is the strongest possible version of "children as a prop". The
 * element is created exactly once, when this module is first imported, so its
 * identity can never change — not when the provider re-renders, and not when
 * DeepTree re-renders to handle the toggle below.
 *
 * EXERCISE: move `<AppFrame />` into SettingsProvider.tsx's own JSX instead of
 * passing it in. Every pass-through badge immediately starts climbing in
 * lockstep with the consumers. The "context only re-renders consumers"
 * property was never about context — it is element identity.
 */
const TREE = (
  <>
    <div className="rounded-xl border border-border bg-surface p-3">
      <SettingsControls />
    </div>
    <AppFrame />
  </>
);

export function DeepTree() {
  const [stableValue, setStableValue] = useState(true);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <SettingsProvider stableValue={stableValue}>{TREE}</SettingsProvider>
        </div>

        <div className="space-y-3">
          <ControlRow
            label="provider value"
            value={stableValue ? 'useMemo' : 'inline {}'}
            hint="Turn this off, then press the provider's re-render button."
          >
            <Toggle
              label="Memoise the provider value"
              checked={stableValue}
              onChange={setStableValue}
            />
          </ControlRow>

          <p className="text-xs leading-relaxed text-muted">
            The “Re-render the provider” button changes no setting at all. With the value memoised,
            every consumer ignores it. Turn the memo off and all three consumer badges climb on
            every press — that is the trap, live.
          </p>

          <CodeBlock code={PROVIDER_VALUE_TRAP} filename="the provider value trap" />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="Four levels skipped, for free">
          Change the theme and only the three consumers move.{' '}
          <code className="font-mono text-xs">AppFrame</code> through{' '}
          <code className="font-mono text-xs">Toolbar</code> never re-render, and none of them
          mentions settings anywhere in its code. That is the prop-drilling problem solved.
        </Callout>

        <Callout variant="pitfall" title="Context has no selectors">
          Change only the theme and watch <code className="font-mono text-xs">ProfileBadge</code>{' '}
          and <code className="font-mono text-xs">FlagsBadge</code> re-render too. Consumers
          subscribe to the whole value, not the field they read. There is no built-in way to say
          “only wake me for theme”.
        </Callout>
      </div>
    </div>
  );
}
