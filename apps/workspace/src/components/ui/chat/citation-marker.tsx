/**
 * CitationMarker Component
 *
 * Interactive citation chip that appears inline in Markdown content.
 * Shows a styled superscript pill with hover tooltip displaying
 * source filename, page/paragraph, and source text excerpt.
 */

import React, { useState } from 'react';
import type { CitationReference, WebTrustTier, RuntimeConnectorType } from '@/lib/streaming/types';

export interface CitationMarkerProps {
  /** The marker text, e.g. "[1, ¶14]" or "[1]" */
  marker: string;
  /** The citation data */
  citation: CitationReference;
  /** Click handler */
  onClick: (citation: CitationReference) => void;
  /**
   * Optional override for the text shown in the chip. Used by runtime-
   * connector markers (`CAP1`, `WL2`, `CS3`) where the final label depends
   * on a per-type counter maintained by the markdown renderer.
   */
  displayText?: string;
}

/** v4 late-April 2026 (Tranche 11) — trust-tier styling for web citations. */
const TRUST_TIER_CLASSES: Record<WebTrustTier, string> = {
  1: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20',
  2: 'bg-foreground/[0.07] dark:bg-white/10 hover:bg-foreground/[0.14] dark:hover:bg-white/20 hover:text-foreground',
  3: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20',
  4: 'bg-red-500/15 text-red-700 dark:text-red-400 hover:bg-red-500/25',
};

const TRUST_TIER_LABEL: Record<WebTrustTier, string> = {
  1: 'Primary source',
  2: 'Secondary source',
  3: 'Unclassified source',
  4: 'Untrusted source',
};

/**
 * Runtime connector palette (Cap 4, 2026-04-20).
 * Markers are prefixed `[CAPIQ:`, `[WESTLAW:`, `[COSTAR:` and render as
 * `CAP1`, `WL1`, `CS1` with a per-connector counter maintained by the
 * Markdown renderers. See [markdown-renderer.tsx] and [streaming-text.tsx].
 */
const CONNECTOR_CLASSES: Record<RuntimeConnectorType, string> = {
  capiq:
    'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/20',
  westlaw:
    'bg-violet-500/10 text-violet-700 dark:text-violet-400 hover:bg-violet-500/20',
  costar:
    'bg-teal-500/10 text-teal-700 dark:text-teal-400 hover:bg-teal-500/20',
};

const CONNECTOR_LABEL: Record<RuntimeConnectorType, string> = {
  capiq: 'S&P Capital IQ',
  westlaw: 'Westlaw',
  costar: 'CoStar',
};

function detectConnector(marker: string): RuntimeConnectorType | null {
  if (marker.startsWith('[CAPIQ:')) return 'capiq';
  if (marker.startsWith('[WESTLAW:')) return 'westlaw';
  if (marker.startsWith('[COSTAR:')) return 'costar';
  return null;
}

export const CitationMarker: React.FC<CitationMarkerProps> = ({
  marker,
  citation,
  onClick,
  displayText: displayTextOverride,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const connector = detectConnector(marker);

  // Extract display text — strip brackets, keep content. PROV/WEB markers
  // (which carry hashes as display text) get a single bullet. Runtime-connector
  // markers rely on the renderer's per-type counter, supplied via
  // `displayTextOverride`.
  const displayText = displayTextOverride
    ?? (marker.startsWith('[PROV:') || marker.startsWith('[WEB:')
      ? '•'
      : marker.replace(/[[\]]/g, ''));

  // Build location label
  const loc = citation.location;
  const locationParts: string[] = [];
  if (loc.page != null) locationParts.push(`Page ${loc.page}`);
  if (loc.paragraph != null) locationParts.push(`¶${loc.paragraph}`);
  const locationLabel = locationParts.length > 0 ? locationParts.join(', ') : undefined;

  // Truncate source text for tooltip
  const excerpt = loc.text_excerpt
    ? loc.text_excerpt.length > 200
      ? `${loc.text_excerpt.slice(0, 200)}…`
      : loc.text_excerpt
    : null;

  const trustTier = citation.trust_tier;
  const isWeb = citation.source_type === 'web';
  const tierClasses = connector
    ? CONNECTOR_CLASSES[connector]
    : trustTier != null
      ? TRUST_TIER_CLASSES[trustTier]
      : 'bg-foreground/[0.07] dark:bg-white/10 hover:bg-foreground/[0.14] dark:hover:bg-white/20 hover:text-foreground';

  return (
    <span className="relative inline-block">
      <span
        role="button"
        tabIndex={0}
        onClick={() => onClick(citation)}
        onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && onClick(citation)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        data-trust-tier={trustTier}
        data-trust-label={citation.trust_label}
        data-source-type={citation.source_type}
        className={`inline text-[inherit] font-semibold leading-[inherit] tracking-[inherit] px-[4px] py-[1px] mx-[1px] cursor-pointer transition-all duration-150 select-none whitespace-nowrap ${tierClasses}`}
      >
        {displayText}
      </span>

      {/* Hover tooltip — uses only inline elements to avoid <div>-inside-<p> hydration errors */}
      {showTooltip && (citation.title || excerpt) && (
        <span
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 max-w-[90vw] pointer-events-none block"
          role="tooltip"
        >
          <span className="bg-popover border border-border rounded-lg shadow-lg p-3 text-left block">
            {/* Source filename + location */}
            <span className="text-xs font-medium tracking-[-0.07em] text-foreground truncate block mb-1">
              {citation.title}
            </span>
            {isWeb && citation.domain && (
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground block mb-1">
                {citation.domain}
                {citation.published_at ? ` · ${citation.published_at.slice(0, 10)}` : ''}
              </span>
            )}
            {connector && (
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground block mb-1">
                {CONNECTOR_LABEL[connector]}
                {citation.as_of_date ? ` · as of ${citation.as_of_date.slice(0, 10)}` : ''}
              </span>
            )}
            {connector === 'capiq' && citation.company_id && (
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground block mb-1">
                Company: {citation.company_id}
              </span>
            )}
            {connector === 'westlaw' && citation.keycite_status && (
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground block mb-1">
                KeyCite: {citation.keycite_status}
              </span>
            )}
            {connector === 'costar' && citation.property_id && (
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground block mb-1">
                Property: {citation.property_id}
              </span>
            )}
            {locationLabel && (
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground block mb-2">
                {locationLabel}
              </span>
            )}
            {trustTier != null && (
              <span
                data-trust-tier={trustTier}
                className={`inline-block text-[9px] font-medium tracking-[-0.07em] px-1.5 py-0.5 mb-2 ${TRUST_TIER_CLASSES[trustTier].split(' ').filter((c) => !c.startsWith('hover:')).join(' ')}`}
              >
                {TRUST_TIER_LABEL[trustTier]}
              </span>
            )}

            {/* Source text excerpt */}
            {excerpt && (
              <span className="text-[11px] leading-relaxed tracking-[-0.07em] text-muted-foreground border-l-2 border-border pl-2 italic block">
                &ldquo;{excerpt}&rdquo;
              </span>
            )}

            {/* Click hint */}
            <span className="text-[10px] tracking-[-0.07em] text-muted-foreground/60 mt-2 block">
              Click to view reference
            </span>
          </span>
          {/* Tooltip arrow */}
          <span className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 rotate-45 bg-popover border-r border-b border-border block" />
        </span>
      )}
    </span>
  );
};

export default CitationMarker;
