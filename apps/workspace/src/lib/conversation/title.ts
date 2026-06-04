/**
 * Centralized conversation-title resolution.
 *
 * The backend (Cyrenza v4) sends `title` on `/v1/conversations` responses and
 * also pushes `conversation_title` SSE events during streaming. When a title
 * is missing (new conversation, backend hasn't generated one yet, or the
 * generation step failed), the UI must produce a stable, informative
 * fallback rather than a bare "Untitled".
 *
 * Resolution order:
 *   1. Trimmed backend title (preferred)
 *   2. "Generating title…" placeholder when a stream is in flight and no
 *      title has arrived yet (only applies where the caller knows this)
 *   3. Snippet of the first user message, if available
 *   4. Snippet of the last message preview (sidebar list case)
 *   5. Hardcoded DEFAULT_CONVERSATION_TITLE
 */

// Matches the "Sessions" sidebar label — the singular form of the section
// name. The constant name stays `CONVERSATION` for backward compatibility
// with existing imports; it's the value that's user-facing.
export const DEFAULT_CONVERSATION_TITLE = 'New Session';
export const GENERATING_TITLE_PLACEHOLDER = 'Generating title…';
export const TITLE_MAX_LEN = 60;

/**
 * Strip markdown syntax to produce clean plain text for conversation titles.
 * Handles code blocks, inline code, bold/italic, links, blockquotes, tables.
 */
export function stripMarkdownForTitle(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*{1,3}([^*]+)\*{1,3}/g, '$1')
    .replace(/_{1,2}([^_]+)_{1,2}/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^>\s+/gm, '')
    .replace(/\|/g, ' ')
    .replace(/^[-*_]{3,}\s*$/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Common conversational filler prefixes that add no information to a title.
 * Stripped (case-insensitive) only when they appear at the very start.
 * Order matters: longer phrases first so they win over their substrings.
 */
const FILLER_PREFIXES = [
  "i would like to",
  "i'd like you to",
  "i'd like to",
  "i want you to",
  "i want to",
  "i need you to",
  "i need to",
  "could you please",
  "can you please",
  "would you please",
  "could you",
  "can you",
  "would you",
  "please help me",
  "please help",
  "please",
  "help me",
  "let's",
  "lets",
  "hey claude,",
  "hey claude",
  "hi claude,",
  "hi claude",
  "hello,",
  "hello",
  "hey,",
  "hey",
  "hi,",
  "hi",
  "okay,",
  "okay",
  "ok,",
  "ok",
  "so,",
  "so",
];

/**
 * Trim leading filler from `text`, repeating until no more matches.
 * Preserves the casing of the surviving content.
 */
function stripLeadingFiller(text: string): string {
  let result = text.trimStart();
  let changed = true;
  while (changed) {
    changed = false;
    const lower = result.toLowerCase();
    for (const filler of FILLER_PREFIXES) {
      if (lower.startsWith(filler)) {
        const next = result.slice(filler.length);
        // Only strip if the filler is followed by whitespace, punctuation, or
        // end-of-string — avoids eating the start of words like "please" in
        // "pleased to meet you" (defensive; not a real concern here, but cheap).
        if (next === '' || /^[\s,.!?:;-]/.test(next)) {
          result = next.replace(/^[\s,.!?:;-]+/, '');
          changed = true;
          break;
        }
      }
    }
  }
  return result;
}

/**
 * Take the first sentence-ish chunk of text, splitting on . ! ? followed by
 * whitespace or end-of-string. Returns the original string if no terminator
 * is found within a reasonable window.
 */
function firstSentence(text: string): string {
  const match = text.match(/^([^.!?\n]+[.!?])(?:\s|$)/);
  if (match) return match[1].replace(/[.!?]+$/, '');
  // No sentence terminator — also break on the first newline.
  const newlineIdx = text.indexOf('\n');
  return newlineIdx === -1 ? text : text.slice(0, newlineIdx);
}

/**
 * Truncate to maxLen at a word boundary, appending an ellipsis if cut.
 * Avoids ugly mid-word slices like "indemnit…".
 */
function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  // Only prefer a word boundary if it doesn't lop off too much (>40% loss).
  const cut = lastSpace > maxLen * 0.6 ? slice.slice(0, lastSpace) : slice;
  return cut.trimEnd() + '…';
}

/**
 * Produce a clean, title-cased snippet from a (typically user) message.
 *
 * Pipeline: strip markdown → drop filler prefixes ("can you please…")
 * → take first sentence → truncate at word boundary → capitalize first
 * letter → drop trailing punctuation.
 *
 * Examples:
 *   "Can you please review this NDA and flag any unusual indemnity clauses?"
 *     → "Review this NDA and flag any unusual indemnity clauses"
 *   "Hi! I've just signed a mandate for a 3-bedroom apartment in Sea Point…"
 *     → "I've just signed a mandate for a 3-bedroom apartment"
 *
 * Returns '' when the input is empty/whitespace-only after stripping.
 */
export function snippetFromMessage(
  text: string | null | undefined,
  maxLen: number = TITLE_MAX_LEN,
): string {
  if (!text) return '';
  const plain = stripMarkdownForTitle(text);
  if (!plain) return '';

  const dechromed = stripLeadingFiller(plain);
  const sentence = firstSentence(dechromed).trim();
  const candidate = sentence || dechromed;
  const truncated = truncateAtWord(candidate, maxLen).replace(/[\s,.;:!?-]+$/, '');
  if (!truncated) return '';

  // Capitalize first letter without disturbing the rest (preserves acronyms).
  return truncated.charAt(0).toUpperCase() + truncated.slice(1);
}

export interface ResolveTitleInput {
  /** Title from backend (REST or SSE). May be empty/null. */
  title?: string | null;
  /** First user message in the conversation, if known to the caller. */
  firstUserMessage?: string | null;
  /** Server-provided last_message preview (sidebar list case). */
  lastMessage?: string | null;
  /** When true and no title yet, render a "Generating…" placeholder. */
  isStreamingWithoutTitle?: boolean;
}

/**
 * Refusal-shaped openings the title generator sometimes echoes when a turn
 * couldn't be answered (no vault hits, abstention, safety refusal). Backend
 * drops these before persistence as of v4 May 2026 (I-3); this guard is the
 * defensive FE counterpart per the spec — costs nothing and protects stored
 * history that pre-dates the BE drop.
 */
const REFUSAL_TITLE_RE = /^\s*(i don'?t|i (can|cannot|am unable|won'?t)|sorry|no file|there (is|are) no)/i;

function isRefusalShapedTitle(title: string | null | undefined): boolean {
  return !!title && REFUSAL_TITLE_RE.test(title);
}

/**
 * Resolve a conversation's display title with graceful fallbacks.
 * Use this everywhere a conversation title is rendered.
 *
 * v4 May 2026 — a refusal-shaped backend title is treated as missing, so we
 * fall through to the user-message snippet instead of pinning the sidebar
 * with "I don't have access to that file" forever.
 */
export function resolveConversationTitle(input: ResolveTitleInput): string {
  const trimmed = input.title?.trim();
  if (trimmed && !isRefusalShapedTitle(trimmed)) return trimmed;

  if (input.isStreamingWithoutTitle) return GENERATING_TITLE_PLACEHOLDER;

  const fromUser = snippetFromMessage(input.firstUserMessage);
  if (fromUser) return fromUser;

  const fromLast = snippetFromMessage(input.lastMessage);
  if (fromLast) return fromLast;

  return DEFAULT_CONVERSATION_TITLE;
}

/**
 * Resolve a value suitable for pre-filling the rename input.
 * Skips the streaming placeholder so users don't accidentally save it.
 */
export function resolveTitleForEditing(input: ResolveTitleInput): string {
  return resolveConversationTitle({ ...input, isStreamingWithoutTitle: false });
}
