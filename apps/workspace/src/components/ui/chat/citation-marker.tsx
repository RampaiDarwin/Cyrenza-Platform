/**
 * CitationMarker Component
 * 
 * Inline citation marker that appears within streamed text.
 * Compact pill design that shows source reference number.
 */

import React from 'react';
import type { CitationReference } from '@/lib/streaming/types';

export interface CitationMarkerProps {
  /** The marker text, e.g. "[1]" */
  marker: string;
  /** The citation data */
  citation: CitationReference;
  /** Click handler */
  onClick: (citation: CitationReference) => void;
}

/**
 * Inline citation marker - compact pill style
 * Renders as a span for valid inline HTML placement
 */
export const CitationMarker: React.FC<CitationMarkerProps> = ({ 
  marker, 
  citation, 
  onClick
}) => {
  // Extract just the number from marker like "[1]" -> "1"
  const displayNumber = marker.replace(/[\[\]]/g, '');
  
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={() => onClick(citation)}
      onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && onClick(citation)}
      title={citation.title || `Source ${citation.source_id}`}
      style={{
        display: 'inline',
        padding: '1px 6px',
        fontSize: '0.8em',
        fontWeight: 500,
        lineHeight: 'inherit',
        verticalAlign: 'middle',
        backgroundColor: '#f5f5f5',
        color: '#737373',
        borderRadius: '3px',
        cursor: 'pointer',
      }}
      onMouseEnter={(e: React.MouseEvent<HTMLSpanElement>) => {
        e.currentTarget.style.backgroundColor = '#e5e5e5';
      }}
      onMouseLeave={(e: React.MouseEvent<HTMLSpanElement>) => {
        e.currentTarget.style.backgroundColor = '#f5f5f5';
      }}
    >
      {displayNumber}
    </span>
  );
};

export default CitationMarker;
