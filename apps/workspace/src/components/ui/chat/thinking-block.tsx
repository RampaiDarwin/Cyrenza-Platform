/**
 * ThinkingBlock — italic, dim, collapsible thinking text.
 *
 * Lives inside <WorkingLog />. While streaming: visible with cursor, animated.
 * On stream-complete: auto-collapses to a one-liner ("+ thinking"). Click to
 * re-expand. Renders inside the working log indent so it reads as part of
 * the agent's working scan, not primary content.
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';

export interface ThinkingBlockProps {
  /** Thinking text accumulated from thinking_delta events */
  content: string;
  /** True while the thinking content_block is open (deltas still arriving) */
  isStreaming: boolean;
  /** First-sentence label shown when collapsed */
  label?: string;
  className?: string;
}

export const ThinkingBlock: React.FC<ThinkingBlockProps> = React.memo(
  ({ content, isStreaming, label, className }) => {
    const [isOpen, setIsOpen] = useState(isStreaming);
    const wasStreamingRef = useRef(isStreaming);

    useEffect(() => {
      if (isStreaming && !wasStreamingRef.current) setIsOpen(true);
      else if (!isStreaming && wasStreamingRef.current) setIsOpen(false);
      wasStreamingRef.current = isStreaming;
    }, [isStreaming]);

    if (!content && !isStreaming) return null;

    const summary =
      label ||
      (content ? content.split(/[.!?]\s/)[0]?.slice(0, 80) || 'Thinking' : 'Thinking');

    return (
      <div className={cn('animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]', className)}>
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-center gap-1.5 w-full text-left py-0.5 cursor-pointer hover:bg-muted/30 transition-colors"
        >
          <ChevronRight
            className={cn(
              'w-3 h-3 text-muted-foreground/50 flex-shrink-0 transition-transform duration-200',
              isOpen && 'rotate-90',
            )}
          />
          <span
            className={cn(
              'text-xs italic font-normal tracking-[-0.025em] text-muted-foreground flex-1 truncate',
              isStreaming && 'animate-shimmer',
            )}
          >
            {isStreaming && !content ? 'Thinking…' : summary}
          </span>
        </button>

        {isOpen && (
          <div className="pl-4 pt-1 pb-1.5 italic text-muted-foreground/85">
            <MarkdownRenderer content={content} compact />
            {isStreaming && (
              <span
                aria-hidden
                className="inline-block w-[2px] h-[1em] -mb-[0.15em] ml-0.5 bg-muted-foreground align-middle"
                style={{ animation: 'cursorBlink 1s steps(1) infinite' }}
              />
            )}
          </div>
        )}
      </div>
    );
  },
);

ThinkingBlock.displayName = 'ThinkingBlock';

export default ThinkingBlock;
