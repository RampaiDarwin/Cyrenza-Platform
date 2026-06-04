/**
 * Parse `Flags:` line from agent output.
 *
 * Convention (v4 May 2026): substantive deliverables end with a single
 * `Flags:` line capturing 0–5 items the user should know that sit OUTSIDE
 * the formal artifact (drafting carry-overs, definitional inconsistencies,
 * deadline risks). When there's nothing to flag, the agent writes
 * `Flags: none.` — we render the empty case too because stable presence
 * is itself a trust signal.
 *
 * Wire shapes seen in production:
 *   - "Flags: none." / "Flags: None"
 *   - "Flags: (1) item one; (2) item two; (3) item three"
 *   - "Flags: item one; item two"
 *
 * Returns { content, flags } where:
 *   - `content` is the original text minus the Flags line (and the trailing
 *     blank line preceding it if present)
 *   - `flags` is the parsed list — `null` when no Flags line exists,
 *     `[]` when present but empty (Flags: none), array of strings otherwise.
 */
export interface ParsedFlags {
  content: string;
  flags: string[] | null;
}

const FLAGS_LINE_RE = /(?:^|\n)\s*Flags:\s*(.*?)\s*$/i;

const ENUM_PREFIX_RE = /^\s*\(?\d+\)?\s*[.)]?\s*/;

export function parseFlags(text: string): ParsedFlags {
  if (!text) return { content: text, flags: null };
  const match = text.match(FLAGS_LINE_RE);
  if (!match) return { content: text, flags: null };

  const tail = (match[1] || '').trim();
  // Strip the matched Flags line + any trailing whitespace from content.
  const content = text.slice(0, match.index).replace(/\s+$/, '');

  // "none" / "none." / "n/a" → empty list (rendered as the stable "no flags"
  // chip rather than dropped — empty presence matters).
  if (/^(none\.?|n\/?a)$/i.test(tail)) {
    return { content, flags: [] };
  }

  // Split on `;` first (canonical separator), fall back to ` | ` if used.
  const raw = (tail.includes(';') ? tail.split(';') : tail.split(' | '))
    .map((s) => s.trim())
    .filter(Boolean)
    // Strip leading "(N)" or "N." enumeration prefixes — the agent style
    // includes them but they're noise once we're rendering as chips.
    .map((s) => s.replace(ENUM_PREFIX_RE, '').trim())
    .filter(Boolean);

  return { content, flags: raw.length > 0 ? raw : [] };
}
