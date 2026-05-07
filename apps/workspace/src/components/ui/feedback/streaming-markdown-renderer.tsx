/**
 * StreamingMarkdownRenderer — Block-boundary markdown parsing
 *
 * During streaming, splits content into "completed" blocks and a "trailing" block.
 * Completed blocks (paragraphs, code fences, etc. followed by another block) are
 * wrapped in React.memo and never re-parsed. Only the trailing (in-progress) block
 * is re-parsed on each token.
 *
 * After streaming completes, renders the full content as a single block.
 */

import React, { useMemo } from 'react';
import { MarkdownRenderer } from './markdown-renderer';
import type {
  CitationReference,
  ConsultationReference,
  FactReference,
} from '@/lib/streaming/types';

interface StreamingMarkdownRendererProps {
  content: string;
  isStreaming: boolean;
  citations?: Map<string, CitationReference>;
  factCitations?: Map<string, FactReference>;
  consultCitations?: Map<string, ConsultationReference>;
  onCitationClick?: (citation: CitationReference) => void;
  onFactClick?: (fact: FactReference) => void;
  onConsultClick?: (consult: ConsultationReference) => void;
  className?: string;
}

interface BlockSplit {
  /** Fully completed blocks — content after them exists, so they won't change */
  completed: string[];
  /** The last (in-progress) block — may still receive tokens */
  trailing: string;
}

/**
 * Split content into completed blocks and a trailing block.
 *
 * Block boundaries:
 * - Double newline (paragraph break)
 * - Code fence (``` ... ```) treated as a single block
 * - Horizontal rules (---, ***)
 *
 * An unclosed code fence stays in the trailing block since it's still receiving content.
 */
function splitIntoBlocks(content: string): BlockSplit {
  const blocks: string[] = [];
  let current = '';
  let inCodeFence = false;

  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trimStart();

    if (trimmed.startsWith('```')) {
      if (inCodeFence) {
        // End of code fence — completes this block
        current += line + '\n';
        blocks.push(current);
        current = '';
        inCodeFence = false;
      } else {
        // Start of code fence — flush current content block if any
        if (current.trim()) {
          blocks.push(current);
          current = '';
        }
        current += line + '\n';
        inCodeFence = true;
      }
    } else if (!inCodeFence && line === '' && current.trim()) {
      // Empty line = paragraph boundary (outside code fence)
      blocks.push(current);
      current = '';
    } else if (!inCodeFence && /^(-{3,}|\*{3,}|_{3,})\s*$/.test(trimmed) && current.trim()) {
      // Horizontal rule — flush current block, add rule as its own block
      blocks.push(current);
      blocks.push(line + '\n');
      current = '';
    } else {
      current += line + '\n';
    }
  }

  // Whatever remains is the trailing (incomplete) block
  return {
    completed: blocks,
    trailing: current,
  };
}

/**
 * Memoized completed block — only re-renders if content changes (it won't during streaming).
 */
const MemoizedBlock = React.memo<{
  content: string;
  citations?: Map<string, CitationReference>;
  factCitations?: Map<string, FactReference>;
  consultCitations?: Map<string, ConsultationReference>;
  onCitationClick?: (citation: CitationReference) => void;
  onFactClick?: (fact: FactReference) => void;
  onConsultClick?: (consult: ConsultationReference) => void;
}>(({ content, citations, factCitations, consultCitations, onCitationClick, onFactClick, onConsultClick }) => (
  <MarkdownRenderer
    content={content}
    citations={citations}
    factCitations={factCitations}
    consultCitations={consultCitations}
    onCitationClick={onCitationClick}
    onFactClick={onFactClick}
    onConsultClick={onConsultClick}
  />
));
MemoizedBlock.displayName = 'MemoizedBlock';

export const StreamingMarkdownRenderer = React.memo<StreamingMarkdownRendererProps>(({
  content,
  isStreaming,
  citations,
  factCitations,
  consultCitations,
  onCitationClick,
  onFactClick,
  onConsultClick,
  className,
}) => {
  // When not streaming, render everything in one pass (no splitting overhead)
  if (!isStreaming) {
    return (
      <div className={className}>
        <MarkdownRenderer
          content={content}
          citations={citations}
          factCitations={factCitations}
          consultCitations={consultCitations}
          onCitationClick={onCitationClick}
          onFactClick={onFactClick}
          onConsultClick={onConsultClick}
        />
      </div>
    );
  }

  // During streaming, split into completed + trailing blocks
  const { completed, trailing } = useMemo(() => splitIntoBlocks(content), [content]);

  return (
    <div className={className}>
      {completed.map((block, i) => (
        <MemoizedBlock
          key={i}
          content={block}
          citations={citations}
          factCitations={factCitations}
          consultCitations={consultCitations}
          onCitationClick={onCitationClick}
          onFactClick={onFactClick}
          onConsultClick={onConsultClick}
        />
      ))}
      {trailing.trim() && (
        <MarkdownRenderer
          content={trailing}
          citations={citations}
          factCitations={factCitations}
          consultCitations={consultCitations}
          onCitationClick={onCitationClick}
          onFactClick={onFactClick}
          onConsultClick={onConsultClick}
        />
      )}
    </div>
  );
});

StreamingMarkdownRenderer.displayName = 'StreamingMarkdownRenderer';

export default StreamingMarkdownRenderer;
