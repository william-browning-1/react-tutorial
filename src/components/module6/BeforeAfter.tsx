import { ArrowRight, TrendingDown } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Callout } from '@/components/ui/Callout';
import { COMPARISONS } from '@/config/module6Data';
import { cn } from '@/utils/cn';

/**
 * BeforeAfter — the same job, written twice.
 *
 * CONCEPT: the line counts below are computed from the code strings at render
 * time rather than typed in by hand, so they cannot drift away from the code
 * actually on screen. Edit a sample and the numbers follow.
 *
 * PITFALL for the reader: line count is the *least* interesting thing on this
 * page. A hook that halves your line count but hides a race condition is a bad
 * trade. Read the "what it really buys you" note under each pair — that is the
 * argument. Fewer lines is a side effect.
 */

function countLines(code: string): number {
  return code.trim().split('\n').length;
}

export function BeforeAfter() {
  const totals = COMPARISONS.reduce(
    (acc, c) => ({
      before: acc.before + countLines(c.before),
      after: acc.after + countLines(c.after),
    }),
    { before: 0, after: 0 },
  );

  const totalSaved = totals.before - totals.after;
  const totalPct = Math.round((totalSaved / totals.before) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-learn/40 bg-learn-soft p-4">
        <TrendingDown className="h-5 w-5 shrink-0 text-learn" aria-hidden="true" />
        <div>
          <p className="font-mono text-2xl font-semibold tabular-nums text-text">
            {totals.before} <ArrowRight className="mx-1 inline h-4 w-4 text-muted" /> {totals.after}
            <span className="ml-2 text-sm font-normal text-learn">
              −{totalSaved} lines ({totalPct}%)
            </span>
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Across three components — and every additional component that needs the same behaviour
            now costs one line instead of the whole block.
          </p>
        </div>
      </div>

      {COMPARISONS.map((c) => {
        const beforeLines = countLines(c.before);
        const afterLines = countLines(c.after);
        const saved = beforeLines - afterLines;

        return (
          <div key={c.id} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-text">{c.title}</h3>
              <span className="font-mono text-xs text-muted">
                <span className="text-pitfall">{beforeLines}</span>
                {' → '}
                <span className="text-learn">{afterLines}</span>
                {' lines '}
                <span className={cn(saved > 0 ? 'text-learn' : 'text-muted')}>(−{saved})</span>
              </span>
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              <CodeBlock code={c.before} filename="before — written inline" />
              <CodeBlock code={c.after} filename="after — one hook call" />
            </div>

            <p className="rounded-md border border-border bg-surface-2 px-3 py-2 text-xs leading-relaxed text-muted">
              <strong className="text-text">What it really buys you: </strong>
              {c.realWin}
            </p>
          </div>
        );
      })}

      <div className="grid gap-3 lg:grid-cols-2">
        <Callout variant="learn" title="The win is correctness, not brevity">
          Each “before” block contains one line that is easy to omit and produces a bug you will not
          notice locally — the try/catch, the clearTimeout, the ignore flag. Extract it once and
          every future call site inherits the fix.
        </Callout>

        <Callout variant="pitfall" title="Do not extract too early">
          A hook used in exactly one place is usually just indirection: you now read two files
          instead of one. Wait for the second or third copy before extracting — by then you also
          know which parts genuinely vary.
        </Callout>
      </div>
    </div>
  );
}
