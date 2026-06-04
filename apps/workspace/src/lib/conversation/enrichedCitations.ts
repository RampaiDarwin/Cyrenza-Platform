/**
 * Enriched-citation projection — v4 May 2026 wire contract.
 *
 * The backend now ships per-marker citations with `filename`, `section_path`,
 * `preview` (≤200 chars), `page`, `chunk_id`, `source_file_id`, plus the
 * marker discriminator `{ kind, ordinal }`. Body text carries the rendered
 * superscript form `[^N]` (PROV), `[^W3]` (WEB), `[^F2]` (FACT) — the raw
 * `[PROV:…]` markers never reach the FE.
 *
 * The existing inline-citation renderer (markdown-renderer.tsx → CitationMarker)
 * already understands `[^N]` / `[^WN]` / `[^FN]` and looks up citation
 * metadata in a `Map<string, CitationReference>` keyed by the footnote-ref
 * string. This module projects the enriched wire shape onto that map so the
 * existing renderer + CitationMarker + CitationPanel pipeline picks it up
 * without any per-component edits.
 *
 * Orphan citations (`orphan: true`) are intentionally NOT registered in the
 * map — the renderer's gray-sup fallback then handles them, mirroring the
 * spec's "render grayed, no click".
 */

import type {
  CitationReference,
  EnrichedCitation,
} from '@/lib/streaming/types';

/**
 * The marker-ref string the renderer uses as a map key. PROV → `[^N]`,
 * WEB → `[^WN]`, FACT → `[^FN]`. Keep in sync with the parser in
 * markdown-renderer.tsx (`parseFootnoteRef`).
 */
export function footnoteRefFor(kind: EnrichedCitation['kind'], ordinal: number): string {
  if (kind === 'web') return `[^W${ordinal}]`;
  if (kind === 'fact') return `[^F${ordinal}]`;
  return `[^${ordinal}]`;
}

/**
 * Project a single enriched citation onto the CitationReference shape
 * consumed by CitationMarker + the CitationPanel selector.
 *
 * Field handling:
 *   - **Legacy fields** (`title`, `location.text_excerpt`, etc.) are filled
 *     so the existing tooltip and the legacy panel branches still work
 *     unchanged.
 *   - **Enriched fields** (`filename`, `section_path`, `preview`, `kind`,
 *     `source_file_id`) are written directly so the panel rebuild can read
 *     first-class structured data instead of decoding it back out of
 *     `text_excerpt`.
 *
 *   - PROV → `title=filename`, `filename`, `section_path` (omitted when
 *     "whole document"), `page`, `preview`, `source_file_id` (panel passes
 *     this to openDocPanel — never rendered as text).
 *   - WEB  → `title`, `domain`, `published_at`, `trust_tier`, `url`,
 *     `preview`.
 *   - FACT → `kind_subtype`, `preview`. Title is the preview slice so the
 *     panel card has a readable heading.
 */
export function projectEnrichedCitation(c: EnrichedCitation): CitationReference {
  const marker = footnoteRefFor(c.kind, c.ordinal);

  if (c.kind === 'web') {
    return {
      marker,
      source_id: c.url_hash ?? c.url ?? `web:${c.ordinal}`,
      title: c.title || c.domain || c.url || `Source ${c.ordinal}`,
      source_type: 'web',
      location: { text_excerpt: c.preview ?? '' },
      domain: c.domain,
      published_at: c.published_at,
      trust_tier: c.trust_tier,
      url: c.url,
      // Enriched
      kind: 'web',
      preview: c.preview,
    };
  }

  if (c.kind === 'fact') {
    return {
      marker,
      source_id: c.fact_id ?? c.source_id ?? `fact:${c.ordinal}`,
      title: c.preview?.slice(0, 80) || `Fact ${c.ordinal}`,
      // Not in CitationReference's source_type union — fall back to
      // 'knowledge_base' for exhaustive switches. The panel routes off
      // `kind === 'fact'` instead.
      source_type: 'knowledge_base',
      location: { text_excerpt: c.preview ?? '' },
      // Enriched
      kind: 'fact',
      preview: c.preview,
      kind_subtype: c.kind_subtype,
    };
  }

  // PROV (vault) — the common case.
  // "whole document" is the backend's sentinel for a file-level citation;
  // surface it as absent so the panel omits the subheader entirely.
  const sectionPath =
    c.section_path && c.section_path !== 'whole document'
      ? c.section_path
      : undefined;
  return {
    marker,
    source_id: c.source_file_id ?? c.chunk_id ?? `prov:${c.ordinal}`,
    title: c.filename || `Source ${c.ordinal}`,
    source_type: 'document',
    location: {
      page: c.page && c.page > 0 ? c.page : undefined,
      // text_excerpt kept = preview (no section_path prefix) so the
      // CitationMarker tooltip — which still reads `location.text_excerpt` —
      // shows the clean snippet. The panel reads the enriched fields below.
      text_excerpt: c.preview ?? '',
    },
    // Enriched
    kind: 'prov',
    filename: c.filename,
    section_path: sectionPath,
    preview: c.preview,
    source_file_id: c.source_file_id,
    chunk_id: c.chunk_id,
  };
}

/**
 * Build the `Map<string, CitationReference>` the inline-citation renderer
 * expects, keyed by footnote-ref string. Orphan citations are skipped on
 * purpose so the renderer's gray-sup fallback paints them.
 *
 * Returns `undefined` when the input is empty so the caller can short-circuit
 * the prop and skip the renderer's citation pass entirely.
 */
export function buildEnrichedCitationMap(
  citations: readonly EnrichedCitation[] | undefined,
): Map<string, CitationReference> | undefined {
  if (!citations || citations.length === 0) return undefined;
  const map = new Map<string, CitationReference>();
  for (const c of citations) {
    if (c.orphan) continue;
    map.set(footnoteRefFor(c.kind, c.ordinal), projectEnrichedCitation(c));
  }
  return map.size > 0 ? map : undefined;
}
