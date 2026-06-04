/**
 * Plan-mode markdown detection helpers.
 *
 * Plan Mode (May 2026) is the FE-visible surface of an agentic arc that
 * proposes a plan before executing. The agent emits two markdown headings
 * inside its assistant text:
 *
 *   ## PROPOSED PLAN     — switch from chat renderer to plan-card renderer
 *   ## CHECKPOINT — …    — render an inline confirm/redirect chip below it
 *
 * The phase + checkpoint signal are also surfaced as canonical fields on the
 * SSE protocol (`plan_mode`, `plan_phase`, `awaiting_checkpoint_confirmation`),
 * but the markdown patterns are the structural cues used by the renderer to
 * locate WHERE in the message to render the plan card / checkpoint chip.
 *
 * These helpers are intentionally framework-agnostic strings of regex —
 * they're called from both the streaming buffer (live render) and from
 * persisted message content (history render). No side effects.
 */

/**
 * Match `## PROPOSED PLAN` as a Markdown heading at the start of a line.
 * Case-insensitive. Allows trailing punctuation/whitespace on the same line
 * (the agent sometimes appends a colon, em-dash, or extra spaces).
 */
const PROPOSED_PLAN_HEADING = /^##\s+PROPOSED\s+PLAN\b/im;

/**
 * Match `## CHECKPOINT` as a Markdown heading at the start of a line.
 * Used both for "is there ANY checkpoint heading?" detection and for
 * locating the LAST checkpoint heading in the message text. The trailing
 * em-dash + summary that the agent emits after CHECKPOINT is part of the
 * heading line; we don't capture it here — callers who need the summary
 * can split the line.
 */
const CHECKPOINT_HEADING = /^##\s+CHECKPOINT\b/gim;

/** True when the assistant text contains a `## PROPOSED PLAN` heading. */
export function hasProposedPlanHeading(text: string | null | undefined): boolean {
  if (!text) return false;
  return PROPOSED_PLAN_HEADING.test(text);
}

/** True when the assistant text contains at least one `## CHECKPOINT` heading. */
export function hasCheckpointHeading(text: string | null | undefined): boolean {
  if (!text) return false;
  // Reset the regex state — `g` flag makes lastIndex stateful.
  CHECKPOINT_HEADING.lastIndex = 0;
  return CHECKPOINT_HEADING.test(text);
}

/**
 * Locate the last `## CHECKPOINT …` heading line in the message text and
 * return its character offset + the full heading line (without the leading
 * `## `). Used to anchor the inline confirm/redirect chip directly under
 * the heading rather than at the bottom of the message.
 *
 * Returns `null` when no checkpoint heading is present.
 */
export function findLastCheckpointHeading(
  text: string | null | undefined,
): { lineOffset: number; heading: string } | null {
  if (!text) return null;
  CHECKPOINT_HEADING.lastIndex = 0;
  let last: RegExpExecArray | null = null;
  let match: RegExpExecArray | null;
  while ((match = CHECKPOINT_HEADING.exec(text)) !== null) {
    last = match;
  }
  if (!last) return null;
  // Capture the rest of the heading line so the caller can render
  // "CHECKPOINT — confirm prior reviews match precedent" verbatim.
  const lineEnd = text.indexOf('\n', last.index);
  const heading = text
    .slice(last.index, lineEnd === -1 ? text.length : lineEnd)
    .replace(/^##\s+/, '')
    .trim();
  return { lineOffset: last.index, heading };
}
