import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';

interface ReasoningDisclosureProps {
  /** Short label (first sentence of reasoning, truncated to 80 chars) */
  label: string;
  /** Full reasoning text */
  content: string;
  /** Whether reasoning is still streaming */
  isStreaming: boolean;
  /** Token count for thinking phase (shown as subtle indicator) */
  tokenCount?: number;
  className?: string;
}

/**
 * Collapsible reasoning disclosure block.
 * Collapsed by default — shows label. Expanding reveals full reasoning text
 * with smooth height animation.
 */
export const ReasoningDisclosure: React.FC<ReasoningDisclosureProps> = ({
  label,
  content,
  isStreaming,
  tokenCount,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(isStreaming);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);
  const wasStreamingRef = useRef(isStreaming);

  // Auto-expand while streaming, auto-collapse when reasoning completes
  useEffect(() => {
    if (isStreaming && !wasStreamingRef.current) {
      setIsOpen(true);
    } else if (!isStreaming && wasStreamingRef.current) {
      setIsOpen(false);
    }
    wasStreamingRef.current = isStreaming;
  }, [isStreaming]);

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [content, isOpen]);

  return (
    <div className={cn('mb-5 animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]', className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-start gap-2 cursor-pointer px-2.5 py-1.5 -mx-2.5 w-[calc(100%+20px)] transition-colors duration-150',
          !isOpen && 'hover:bg-muted/60 active:bg-muted',
        )}
      >
        <span className={cn(
          'text-sm font-normal tracking-[-0.025em] text-muted-foreground flex-1 text-left',
          isStreaming && 'animate-shimmer',
        )}>
          {isStreaming ? 'Thinking...' : label}
        </span>
        {!isStreaming && tokenCount != null && tokenCount > 0 && (
          <span className="text-xs tracking-[-0.025em] text-muted-foreground/40 flex-shrink-0 mt-0.5 tabular-nums">
            {tokenCount >= 1000 ? `${(tokenCount / 1000).toFixed(1)}k` : tokenCount} tokens
          </span>
        )}
        <ChevronRight
          className={cn(
            'w-3.5 h-3.5 text-muted-foreground/60 flex-shrink-0 mt-0.5 transition-transform duration-200 ease-out',
            isOpen && 'rotate-90',
          )}
        />
      </button>
      <div
        className="overflow-hidden transition-[max-height,opacity] duration-300 ease-out"
        style={{
          maxHeight: isOpen ? `${contentHeight + 16}px` : '0px',
          opacity: isOpen ? 1 : 0,
        }}
      >
        {/* Thinking body: italic + dimmed muted-foreground (~50–70% on the
            page bg in light/dark modes) so it reads as a working log rather
            than primary content. The compact MarkdownRenderer renders any
            `## headers` inside thinking as bold-semibold lead lines. While
            streaming, a blinking caret sits at the tail. */}
        <div
          ref={contentRef}
          className="pt-2 pb-1 pl-3 border-l border-border/40 text-sm font-normal italic tracking-[-0.025em] text-muted-foreground leading-relaxed"
        >
          <MarkdownRenderer content={content} compact />
          {isStreaming && (
            <span
              aria-hidden
              className="inline-block w-[2px] h-[1em] -mb-[0.15em] ml-0.5 bg-muted-foreground align-middle"
              style={{ animation: 'cursorBlink 1s steps(1) infinite' }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ReasoningDisclosure;
