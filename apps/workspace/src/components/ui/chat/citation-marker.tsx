/**
 * CitationMarker Component
 *
 * Interactive citation chip that appears inline in Markdown content.
 * Shows a styled superscript pill with hover tooltip displaying
 * source filename, page/paragraph, and source text excerpt.
 */

import React, { useState } from 'react';
import type { CitationReference } from '@/lib/streaming/types';

export interface CitationMarkerProps {
  /** The marker text, e.g. "[1, ¶14]" or "[1]" */
  marker: string;
  /** The citation data */
  citation: CitationReference;
  /** Click handler */
  onClick: (citation: CitationReference) => void;
}

export const CitationMarker: React.FC<CitationMarkerProps> = ({
  marker,
  citation,
  onClick
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  // Extract display text — strip brackets, keep content
  const displayText = marker.replace(/[\[\]]/g, '');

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

  return (
    <span className="relative inline-block">
      <span
        role="button"
        tabIndex={0}
        onClick={() => onClick(citation)}
        onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && onClick(citation)}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="inline text-[inherit] font-semibold leading-[inherit] tracking-[inherit] bg-foreground/[0.07] dark:bg-white/10 px-[4px] py-[1px] mx-[1px] cursor-pointer transition-all duration-150 hover:bg-foreground/[0.14] dark:hover:bg-white/20 hover:text-foreground select-none whitespace-nowrap"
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
            {locationLabel && (
              <span className="text-[10px] tracking-[-0.07em] text-muted-foreground block mb-2">
                {locationLabel}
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
