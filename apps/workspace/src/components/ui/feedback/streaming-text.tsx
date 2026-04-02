/**
 * StreamingText Component — Pipeline v2
 *
 * During streaming: uses block-boundary markdown parsing —
 * completed blocks (paragraphs, code fences) are memoized,
 * only the trailing incomplete block is reparsed per token.
 *
 * After streaming: renders full content in a single markdown pass.
 *
 * Pipeline v2 content parsing:
 * - [STEP: desc]             → plan checklist (pending)
 * - [DONE: desc]             → plan checklist (completed)
 * - [BLOCKED: desc | reason] → plan checklist (blocked)
 */

import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import type { CitationReference, ChecklistStep } from '@/stores/chat/types';
import { CitationMarker } from '@/components/ui/chat/citation-marker';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';
import { StreamingMarkdownRenderer } from '@/components/ui/feedback/streaming-markdown-renderer';

interface StreamingTextProps {
  /** The text content to display */
  content: string;
  /** Whether the text is currently streaming */
  isStreaming?: boolean;
  /** Additional class names */
  className?: string;
  /** Whether to render markdown (default: true) */
  renderMarkdown?: boolean;
  /** Map of inline citations (marker -> citation reference) */
  inlineCitations?: Map<string, CitationReference>;
  /** Callback when a citation marker is clicked */
  onCitationClick?: (citation: CitationReference) => void;
}

// =============================================================================
// CONTENT PARSING — Pipeline v2
// =============================================================================

/**
 * Parse [STEP:], [DONE:], [BLOCKED:] markers from content.
 * Returns the cleaned text (markers removed) and extracted steps.
 */
export function parseChecklistMarkers(text: string): { cleanText: string; steps: ChecklistStep[] } {
  const steps: ChecklistStep[] = [];
  let stepIndex = 0;

  const cleanText = text.replace(
    /\[(STEP|DONE|BLOCKED):\s*([^\]|]+?)(?:\s*\|\s*([^\]]+))?\]/g,
    (_match, type: string, desc: string, reason?: string) => {
      const status: ChecklistStep['status'] =
        type === 'DONE' ? 'completed' :
        type === 'BLOCKED' ? 'blocked' :
        'pending';
      steps.push({
        step_index: stepIndex++,
        description: desc.trim(),
        status,
        reason: reason?.trim() || '',
      });
      return ''; // Remove marker from display text
    }
  );

  return { cleanText: cleanText.trim(), steps };
}

/**
 * Process text to extract and render citation markers
 */
function processCitationMarkers(
  text: string,
  citations: Map<string, CitationReference> | undefined,
  onCitationClick: ((citation: CitationReference) => void) | undefined
): React.ReactNode {
  if (!text) return text;

  const citationPattern = /(\[\d+\])/g;
  const parts = text.split(citationPattern);

  if (parts.length === 1) return text;

  return parts.map((part, index) => {
    if (part.match(/^\[\d+\]$/)) {
      const citation = citations?.get(part);
      if (citation && onCitationClick) {
        return (
          <CitationMarker
            key={index}
            marker={part}
            citation={citation}
            onClick={onCitationClick}
          />
        );
      }
      // No metadata — render as styled superscript badge (non-interactive)
      const num = part.replace(/[\[\]]/g, '');
      return (
        <sup
          key={index}
          className="inline-flex items-center justify-center w-[14px] h-[14px] -top-[0.4em] ml-[1px] mr-[1px] text-[9px] font-medium leading-none bg-muted text-muted-foreground select-none"
        >
          {num}
        </sup>
      );
    }
    return part;
  });
}

export const StreamingText: React.FC<StreamingTextProps> = React.memo(({
  content,
  isStreaming = false,
  className,
  renderMarkdown = true,
  inlineCitations,
  onCitationClick,
}) => {
  // Parse content and normalize inline pipe tables.
  // Tool results sometimes emit markdown pipe tables on a single line:
  //   "... found | A | B | | --- | --- | | x | y |"
  // Markdown needs each row on its own line. This normalizer detects the
  // separator row (| --- | --- |) and splits adjacent pipe rows onto newlines.
  const displayText = useMemo(() => {
    const { cleanText } = parseChecklistMarkers(content);

    // Only apply if a separator row exists (the definitive sign of a pipe table)
    if (/\|\s*-{3,}\s*\|/.test(cleanText) && !cleanText.includes('\n|')) {
      // The table is on one line. Extract the table portion and reformat.
      // Strategy: replace "| " that follows " |" (row boundary) with newline
      return cleanText.replace(/(\|)\s+(\|)/g, '$1\n$2');
    }

    return cleanText;
  }, [content]);

  // During streaming: block-boundary parsing — completed blocks are memoized,
  // only the trailing incomplete block is reparsed per token.
  // After streaming: single-pass markdown render.
  const rendered = useMemo(() => {
    if (!renderMarkdown) {
      return processCitationMarkers(displayText, inlineCitations, onCitationClick);
    }
    if (isStreaming) {
      return (
        <StreamingMarkdownRenderer
          content={displayText}
          isStreaming
          citations={inlineCitations}
          onCitationClick={onCitationClick}
        />
      );
    }
    return (
      <MarkdownRenderer
        content={displayText}
        citations={inlineCitations}
        onCitationClick={onCitationClick}
      />
    );
  }, [displayText, renderMarkdown, isStreaming, inlineCitations, onCitationClick]);

  return (
    <div className={cn('streaming-text', className)}>
      {rendered}
    </div>
  );
});

StreamingText.displayName = 'StreamingText';

export default StreamingText;
