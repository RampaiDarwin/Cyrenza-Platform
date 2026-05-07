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
import type {
  CitationReference,
  ChecklistStep,
  ConsultationReference,
  FactReference,
} from '@/stores/chat/types';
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
  /** Map of inline FACT citations (marker -> fact reference) — v4 late-April 2026 */
  inlineFactCitations?: Map<string, FactReference>;
  /** Map of inline CONSULT citations (marker -> consultation reference) — v4 late-April 2026 */
  inlineConsultCitations?: Map<string, ConsultationReference>;
  /** Callback when a citation marker is clicked */
  onCitationClick?: (citation: CitationReference) => void;
  /** Callback when a fact citation marker is clicked */
  onFactClick?: (fact: FactReference) => void;
  /** Callback when a consultation citation marker is clicked */
  onConsultClick?: (consult: ConsultationReference) => void;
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
 * Process text to extract and render citation markers. This non-markdown
 * path is used when `renderMarkdown=false`. The regex is kept in sync with
 * [markdown-renderer.tsx]'s CITATION_RE so live and persisted messages
 * render consistently — including runtime-connector markers (Cap 4,
 * 2026-04-20).
 */
const SIMPLE_CITATION_RE = /(\[\d+\]|\[CAPIQ:[^\]]+\]|\[WESTLAW:[^\]]+\]|\[COSTAR:[^\]]+\])/g;

const RUNTIME_PREFIX = { capiq: 'CAP', westlaw: 'WL', costar: 'CS' } as const;

function simpleMarkerConnector(
  part: string,
): keyof typeof RUNTIME_PREFIX | null {
  if (part.startsWith('[CAPIQ:')) return 'capiq';
  if (part.startsWith('[WESTLAW:')) return 'westlaw';
  if (part.startsWith('[COSTAR:')) return 'costar';
  return null;
}

function processCitationMarkers(
  text: string,
  citations: Map<string, CitationReference> | undefined,
  onCitationClick: ((citation: CitationReference) => void) | undefined
): React.ReactNode {
  if (!text) return text;

  const parts = text.split(SIMPLE_CITATION_RE);

  if (parts.length === 1) return text;

  const counters: Record<keyof typeof RUNTIME_PREFIX, number> = {
    capiq: 0,
    westlaw: 0,
    costar: 0,
  };

  return parts.map((part, index) => {
    const connector = simpleMarkerConnector(part);
    if (connector) {
      counters[connector] += 1;
      const displayText = `${RUNTIME_PREFIX[connector]}${counters[connector]}`;
      const citation = citations?.get(part);
      if (citation && onCitationClick) {
        return (
          <CitationMarker
            key={index}
            marker={part}
            citation={citation}
            onClick={onCitationClick}
            displayText={displayText}
          />
        );
      }
      return (
        <span
          key={index}
          data-source-type="runtime"
          data-connector={connector}
          className="inline text-[inherit] font-semibold leading-[inherit] tracking-[inherit] bg-foreground/[0.07] dark:bg-white/10 px-[4px] py-[1px] mx-[1px] select-none whitespace-nowrap"
        >
          {displayText}
        </span>
      );
    }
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
  inlineFactCitations,
  inlineConsultCitations,
  onCitationClick,
  onFactClick,
  onConsultClick,
}) => {
  // Parse content and normalize inline pipe tables.
  // Tool results sometimes emit markdown pipe tables on a single line:
  //   "... found | A | B | | --- | --- | | x | y |"
  // Markdown needs each row on its own line. This normalizer detects the
  // separator row (| --- | --- |) and splits adjacent pipe rows onto newlines.
  const displayText = useMemo(() => {
    const { cleanText } = parseChecklistMarkers(content);

    // Strip LLM hallucination artifacts — the model occasionally generates
    // "[object Object]" when trying to create structured outlines (a JavaScript
    // serialization pattern from training data). Remove it cleanly.
    let sanitized = cleanText.replace(/\[object Object\],?\s*/g, '');

    // Only apply if a separator row exists (the definitive sign of a pipe table)
    if (/\|\s*-{3,}\s*\|/.test(sanitized) && !sanitized.includes('\n|')) {
      // The table is on one line. Extract the table portion and reformat.
      // Strategy: replace "| " that follows " |" (row boundary) with newline
      return sanitized.replace(/(\|)\s+(\|)/g, '$1\n$2');
    }

    return sanitized;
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
          factCitations={inlineFactCitations}
          consultCitations={inlineConsultCitations}
          onCitationClick={onCitationClick}
          onFactClick={onFactClick}
          onConsultClick={onConsultClick}
        />
      );
    }
    return (
      <MarkdownRenderer
        content={displayText}
        citations={inlineCitations}
        factCitations={inlineFactCitations}
        consultCitations={inlineConsultCitations}
        onCitationClick={onCitationClick}
        onFactClick={onFactClick}
        onConsultClick={onConsultClick}
      />
    );
  }, [
    displayText,
    renderMarkdown,
    isStreaming,
    inlineCitations,
    inlineFactCitations,
    inlineConsultCitations,
    onCitationClick,
    onFactClick,
    onConsultClick,
  ]);

  return (
    <div className={cn('streaming-text', className)}>
      {rendered}
    </div>
  );
});

StreamingText.displayName = 'StreamingText';

export default StreamingText;
