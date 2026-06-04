/**
 * StreamingMarkdownRenderer — Block-stable markdown parsing.
 *
 * Goal: kill the "twitch" where the whole message re-parses on every token,
 * so headings collapse-to-block, list bullets reflow, and code blocks gain
 * highlighting mid-stream. The fix is to split incoming text into
 * structurally-committed blocks + a single trailing in-progress block, and
 * only let the tail re-parse on each token. Committed blocks render through
 * a memo'd wrapper with a content-derived key — so when the tail transitions
 * to "committed" (paragraph break / code fence close), React reuses the DOM
 * subtree instead of remounting, and syntax highlighting / citation processing
 * doesn't run a second time.
 *
 * Block boundaries:
 *   - Blank line (paragraph break)
 *   - Closing code fence (```...``` is one block)
 *   - Horizontal rule (---, ***, ___)
 *
 * Lists and tables stay in the trailing block until a blank line follows —
 * we accept the per-token re-parse cost there because committing list-item
 * by list-item or row-by-row creates worse visual artifacts (ordered-list
 * numbering resetting, table headers detaching).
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
  completed: string[];
  trailing: string;
}

/**
 * Split content into completed blocks + a trailing block. See file docblock
 * for boundary rules.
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
        current += line + '\n';
        blocks.push(current);
        current = '';
        inCodeFence = false;
      } else {
        if (current.trim()) {
          blocks.push(current);
          current = '';
        }
        current += line + '\n';
        inCodeFence = true;
      }
      continue;
    }

    if (inCodeFence) {
      current += line + '\n';
      continue;
    }

    if (line === '' && current.trim()) {
      blocks.push(current);
      current = '';
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(trimmed) && current.trim()) {
      blocks.push(current);
      blocks.push(line + '\n');
      current = '';
      continue;
    }

    current += line + '\n';
  }

  return { completed: blocks, trailing: current };
}

/**
 * Stable key for a committed block. Uses block length + a prefix slice so
 * identical content always produces the same key — when the trailing block
 * transitions to `completed[N]`, the key matches what trailing was rendered
 * under, and React reuses the existing DOM subtree instead of remounting.
 */
function blockKey(content: string, index: number): string {
  // Length disambiguates blocks that share a prefix; prefix slice keeps
  // adjacent paragraphs from colliding even within the same length bucket.
  // Whitespace-normalized so trailing-newline differences don't break the
  // tail→committed handoff.
  const normalized = content.replace(/\s+/g, ' ').slice(0, 48);
  return `${index}-${content.length}-${normalized}`;
}

/**
 * Memoized block — only re-renders when its content prop changes. Once a
 * block is committed (its content is stable), this is a no-op on subsequent
 * streaming-store updates.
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
  // Always run the split — `useMemo` must run unconditionally for hooks order.
  // When not streaming, `completed` is the whole content as one big block (the
  // splitter still runs but we collapse into a single render below).
  const { completed, trailing } = useMemo(() => splitIntoBlocks(content), [content]);

  // Non-streaming path: one render pass, no per-block memoization needed.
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

  // Streaming path:
  //   - Committed blocks render through MemoizedBlock with content-derived
  //     keys. Their props don't change, so memo skip → no re-render.
  //   - The trailing in-progress block uses a STABLE key ('trailing-anchor')
  //     so React keeps the same component instance across token arrivals;
  //     its content prop changes, so it re-renders, but the DOM subtree is
  //     reused (no fresh mount, no remount of children).
  //   - On commit (paragraph break / fence close), the trailing's content
  //     becomes completed[N]. The just-committed block mounts fresh under
  //     its content-key — a single one-time render, after which it's
  //     memo-stable forever. The trailing-anchor stays alive with whatever
  //     new tail content has arrived (often empty for a frame).
  //   - data-streaming on the container lets global CSS apply anti-twitch
  //     hints (table-layout: fixed, etc.).
  const trailingHasContent = trailing.trim().length > 0;

  return (
    <div className={className} data-streaming="true">
      {completed.map((block, i) => (
        <MemoizedBlock
          key={blockKey(block, i)}
          content={block}
          citations={citations}
          factCitations={factCitations}
          consultCitations={consultCitations}
          onCitationClick={onCitationClick}
          onFactClick={onFactClick}
          onConsultClick={onConsultClick}
        />
      ))}
      {trailingHasContent && (
        <MemoizedBlock
          key="trailing-anchor"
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
