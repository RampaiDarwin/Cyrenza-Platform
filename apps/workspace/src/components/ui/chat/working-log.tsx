/**
 * WorkingLog — collapsible container holding the agent's working scan.
 *
 * Per the chat UI rebuild brief: thinking text + tool bullets stream into
 * this container while the agent works. While streaming: header reads
 * "Working…" with auto-expanded body. On stream complete: collapses to a
 * single-line "Used N sources" — chevron click re-expands. Sits above the
 * response prose, visually distinct (left border + tinted bg + smaller font).
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface WorkingLogProps {
  /** True while the message is actively streaming (controls auto-expand). */
  isStreaming: boolean;
  /**
   * Number of tool bullets currently rendered inside the body. Drives the
   * collapsed header label ("Used N sources").
   */
  toolCount: number;
  /**
   * Tool bullets + thinking blocks. Rendered inside the body. Caller passes
   * already-rendered children so this component doesn't need to know the
   * bullet schema.
   */
  children: React.ReactNode;
  className?: string;
}

export const WorkingLog: React.FC<WorkingLogProps> = React.memo(
  ({ isStreaming, toolCount, children, className }) => {
    const [isOpen, setIsOpen] = useState(true);
    const wasStreamingRef = useRef(isStreaming);

    // Auto-expand while streaming; auto-collapse to one-liner once the
    // stream completes (keeps the response prose front-and-center). User
    // can re-open via the chevron.
    useEffect(() => {
      if (isStreaming && !wasStreamingRef.current) setIsOpen(true);
      else if (!isStreaming && wasStreamingRef.current) setIsOpen(false);
      wasStreamingRef.current = isStreaming;
    }, [isStreaming]);

    const headerLabel = isStreaming
      ? 'Working'
      : toolCount > 0
        ? `Used ${toolCount} ${toolCount === 1 ? 'source' : 'sources'}`
        : 'Working log';

    return (
      <div
        className={cn(
          'mb-3 border-l border-border/60 pl-3 py-1 bg-muted/20',
          'animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]',
          className,
        )}
      >
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-center gap-1.5 w-full text-left py-0.5 cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronRight
            className={cn(
              'w-3 h-3 flex-shrink-0 text-muted-foreground/60 transition-transform duration-200',
              isOpen && 'rotate-90',
            )}
          />
          <span
            className={cn(
              'text-[11px] font-normal tracking-[-0.025em] uppercase flex-1',
              isStreaming && 'animate-shimmer',
            )}
          >
            {headerLabel}
          </span>
          {isStreaming && (
            <Loader2 className="w-3 h-3 text-muted-foreground/60 animate-spin flex-shrink-0" />
          )}
        </button>

        <div
          style={{
            maxHeight: isOpen ? '4000px' : '0px',
            overflow: 'hidden',
            transition: 'max-height 240ms ease-out, opacity 240ms ease-out',
            opacity: isOpen ? 1 : 0,
          }}
        >
          <div className="pt-1.5 space-y-1">
            {children}
          </div>
        </div>
      </div>
    );
  },
);

WorkingLog.displayName = 'WorkingLog';

export default WorkingLog;
