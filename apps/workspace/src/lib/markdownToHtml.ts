/**
 * Markdown-to-HTML conversion utility.
 *
 * The backend API returns `content` as Markdown.  The contentEditable editor
 * and the suggestion-augmentation pipeline both expect HTML.  This module
 * bridges the gap by detecting whether a string is already HTML and, if not,
 * converting it with `marked`.
 */

import { marked } from 'marked';

// Configure marked for clean output (no extra wrapping, GFM support)
marked.setOptions({
  gfm: true,
  breaks: false,
});

/** Block-level HTML tags that indicate the string is already HTML. */
const HTML_BLOCK_RE = /^<(?:p|h[1-6]|div|ul|ol|li|table|blockquote|pre|section|article|header|footer|nav|main|aside|figure|figcaption|details|summary|hr)\b/i;

/**
 * Returns `true` when the string appears to already be HTML rather than
 * Markdown.  The heuristic looks for a leading block-level element which is
 * the pattern produced by `contentEditable.innerHTML`.
 */
function isHtml(content: string): boolean {
  const trimmed = content.trimStart();
  return HTML_BLOCK_RE.test(trimmed);
}

/**
 * Guarantee the returned string is HTML.
 *
 * - If the content already looks like HTML it is returned unchanged.
 * - Otherwise it is converted from Markdown → HTML via `marked`.
 * - Empty / falsy input returns an empty-paragraph placeholder.
 */
export function ensureHtml(content: string | undefined | null): string {
  if (!content || !content.trim()) return '<p><br></p>';

  // Already HTML — pass through
  if (isHtml(content)) return content;

  // Convert Markdown → HTML
  const html = marked.parse(content, { async: false }) as string;
  return html || '<p><br></p>';
}
