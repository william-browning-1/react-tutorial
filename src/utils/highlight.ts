/**
 * highlight — a tiny, dependency-free syntax highlighter for TSX snippets.
 *
 * CONCEPT: it walks the source one character at a time. At each position it
 * tries every rule in order and takes the first one that matches *starting
 * exactly here*. First match wins, so RULES order is the priority order:
 * comments and strings sit at the top because a `//` inside a string must not
 * be treated as a comment, and a keyword inside a comment must stay grey.
 *
 * This is deliberately not a real parser. It is ~60 lines, ships no
 * dependency, and is good enough for the short, curated snippets in
 * src/config/. A production editor would use a real tokenizer.
 */

type Rule = [string | null, RegExp];

const RULES: Rule[] = [
  ['com', /\/\/[^\n]*|\/\*[\s\S]*?\*\//g],
  ['str', /(?:"[^"\n]*"|'[^'\n]*'|`[^`]*`)/g],
  ['tag', /<\/?[A-Za-z][\w.]*|\/?>/g],
  // Hook calls get their own color — `useState` should not read as a plain
  // function call when the whole app is about teaching hooks.
  ['deco', /\buse[A-Z]\w*\b/g],
  ['bool', /\b(?:true|false|null|undefined|NaN)\b/g],
  [
    'key',
    /\b(?:const|let|var|function|return|import|export|default|from|if|else|for|while|switch|case|break|new|class|extends|implements|super|async|await|this|typeof|instanceof|in|of|do|yield|interface|type|readonly|as|satisfies)\b/g,
  ],
  ['attr', /\b[A-Za-z_][\w-]*(?=\s*=)/g],
  ['fn', /[A-Za-z_$]\w*(?=\s*\()/g],
  ['type', /\b(?:string|number|boolean|any|void|never|unknown)\b|\b[A-Z]\w*\b/g],
  ['num', /\b\d+\.?\d*\b/g],
  ['op', /=>|[+\-*/%=<>!&|?:]+/g],
  ['punct', /[{}[\]().,;]/g],
];

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function highlight(code: string): string {
  let i = 0;
  const n = code.length;
  let out = '';

  while (i < n) {
    let matched = false;

    for (const [cls, re] of RULES) {
      // LEARN: `lastIndex` + the /g flag is what lets exec() start scanning at
      // an arbitrary offset. Without resetting it every pass, the regex would
      // remember where it stopped last time and skip ahead unpredictably.
      re.lastIndex = i;
      const m = re.exec(code);

      // `m.index === i` is the important guard: we only accept a match that
      // begins at the current cursor, not one found somewhere later.
      if (m && m.index === i && m[0].length > 0) {
        out += cls ? `<span class="tok-${cls}">${esc(m[0])}</span>` : esc(m[0]);
        i += m[0].length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      out += esc(code[i]);
      i++;
    }
  }

  return out;
}
