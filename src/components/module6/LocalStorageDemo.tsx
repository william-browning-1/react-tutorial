import { RotateCcw, Save } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useRenderCount } from '@/hooks/useRenderCount';
import { RenderHighlight } from '@/components/ui/RenderHighlight';
import { Callout } from '@/components/ui/Callout';
import { NOTES_STORAGE_KEY } from '@/config/module6Data';

/**
 * LocalStorageDemo — state that outlives the page.
 *
 * CONCEPT: from the component's point of view this is indistinguishable from
 * useState. Same tuple, same updater form, same rules. That is the mark of a
 * well-shaped custom hook — it borrows an API the caller already knows instead
 * of inventing a new one.
 */
export function LocalStorageDemo() {
  const [notes, setNotes, resetNotes] = useLocalStorage(NOTES_STORAGE_KEY, '');
  const [saveCount, setSaveCount] = useLocalStorage(`${NOTES_STORAGE_KEY}-count`, 0);
  const renders = useRenderCount();

  return (
    <div className="space-y-4">
      <RenderHighlight count={renders} label="LocalStorageDemo">
        <div className="rounded-xl border border-border bg-surface p-4">
          <label
            htmlFor="notes-field"
            className="text-xs font-semibold uppercase tracking-wide text-muted"
          >
            Scratch notes
          </label>

          <textarea
            id="notes-field"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Type something, then reload the page…"
            className="mt-2 w-full resize-y rounded-md border border-border bg-surface px-2.5 py-2 font-mono text-sm text-text placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              // The updater form works exactly as it does with useState —
              // useLocalStorage forwards it through.
              onClick={() => setSaveCount((c) => c + 1)}
              className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Bump counter
            </button>

            <button
              type="button"
              onClick={() => {
                resetNotes();
                setSaveCount(0);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear storage
            </button>

            <code className="ml-auto font-mono text-xs text-accent">
              saveCount = {saveCount}
            </code>
          </div>

          <p className="mt-3 font-mono text-[11px] text-muted">
            localStorage["{NOTES_STORAGE_KEY}"] = {JSON.stringify(notes).slice(0, 60)}
            {JSON.stringify(notes).length > 60 ? '…' : ''}
          </p>
        </div>
      </RenderHighlight>

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="It borrows useState's shape on purpose">
          <code className="font-mono text-xs">
            const [notes, setNotes] = useLocalStorage(key, '')
          </code>{' '}
          reads like useState because it returns the same tuple and supports the same updater form.
          A hook that invents a new API for a familiar job makes every call site harder to read.
        </Callout>

        <Callout variant="exercise" title="Reload, then open a second tab">
          Type something and refresh — it survives. Now open this page in a second tab and edit the
          notes there: this tab updates without a reload, because the hook subscribes to the{' '}
          <code className="font-mono text-xs">storage</code> event and cleans the listener up on
          unmount.
        </Callout>
      </div>
    </div>
  );
}
