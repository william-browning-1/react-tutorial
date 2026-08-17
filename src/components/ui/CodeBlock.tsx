import { useMemo } from 'react';
import { highlight } from '@/utils/highlight';
import { cn } from '@/utils/cn';

/**
 * CodeBlock — a syntax-highlighted, read-only source view.
 *
 * CONCEPT: this is the one place in the app that uses
 * dangerouslySetInnerHTML. The name is a real warning, not decoration: it
 * hands raw HTML to the browser with no sanitising. It is safe *here* because
 * highlight() escapes every &, < and > before wrapping tokens in spans, and
 * because the input is our own config file, never user input.
 *
 * PITFALL: the moment this rendered something a user typed, it would be an XSS
 * hole. If you ever wire an editor into this, escape or sanitise first.
 */

interface CodeBlockProps {
  code: string;
  /** Shown in the little header strip above the code, e.g. "DemoCard.tsx". */
  filename?: string;
  /** Explanation rendered under the code. */
  caption?: string;
  className?: string;
}

export function CodeBlock({ code, filename, caption, className }: CodeBlockProps) {
  // LEARN: highlight() walks the string character by character, so re-running
  // it on every keystroke of the playground would be wasteful. useMemo caches
  // the result and only recomputes when `code` actually changes.
  // Module 4 covers when this is worth doing and when it is cargo cult.
  const html = useMemo(() => highlight(code), [code]);

  return (
    <figure className={cn('m-0', className)}>
      <div className="overflow-hidden rounded-lg border border-code-border bg-code-bg">
        {filename && (
          <div className="border-b border-code-border px-3 py-1.5 font-mono text-xs text-muted">
            {filename}
          </div>
        )}
        {/* The overflow-x-auto lives on the <pre>, not the page. Wide code
            scrolls inside its own box instead of scrolling the whole layout. */}
        <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-relaxed">
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
      {caption && <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}
