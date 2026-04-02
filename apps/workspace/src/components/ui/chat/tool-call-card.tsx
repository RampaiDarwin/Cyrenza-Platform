import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight, Loader2, Check, XCircle } from 'lucide-react';
import type { ToolCallState } from '@/stores/chat/types';

export interface ToolCallCardProps {
  tool: Pick<ToolCallState, 'tool_id' | 'tool_name' | 'status' | 'description' | 'reasoning' | 'duration_ms' | 'result_preview' | 'error' | 'sources' | 'expression' | 'result' | 'progress'>;
  className?: string;
}

export const ToolCallCard: React.FC<ToolCallCardProps> = React.memo(({ tool, className }) => {
  const [isOpen, setIsOpen] = useState(false);

  const isComplete = tool.status === 'completed' || tool.status === 'failed';
  const hasDetail = !!tool.result_preview || !!tool.error || !!tool.reasoning || !!tool.expression;

  // Display label
  const humanToolName = tool.tool_name
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
  const rawDesc = tool.description;
  const displayLabel = (typeof rawDesc === 'string' && rawDesc.length > 0 ? rawDesc : null) || humanToolName;

  // Duration display
  const durationDisplay = tool.duration_ms != null
    ? tool.duration_ms < 1000 ? `${tool.duration_ms}ms` : `${(tool.duration_ms / 1000).toFixed(1)}s`
    : null;

  return (
    <div className={cn('animate-[fadeSlideIn_150ms_ease-out]', className)}>
      {/* Header — clickable to expand, same pattern as reasoning disclosure */}
      <button
        type="button"
        onClick={() => hasDetail && setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 w-full text-left px-2.5 py-1.5 -mx-2.5 transition-colors duration-150',
          hasDetail && !isOpen && 'hover:bg-muted/60 active:bg-muted cursor-pointer',
          hasDetail && isOpen && 'cursor-pointer',
          !hasDetail && 'cursor-default',
        )}
      >
        {/* Status icon */}
        {tool.status === 'running' && (
          <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin flex-shrink-0" />
        )}
        {isComplete && tool.status === 'completed' && (
          <Check className="w-3.5 h-3.5 text-emerald-500/50 flex-shrink-0" />
        )}
        {isComplete && tool.status === 'failed' && (
          <XCircle className="w-3.5 h-3.5 text-red-500/50 flex-shrink-0" />
        )}

        {/* Label */}
        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground flex-1 truncate">
          {displayLabel}
        </span>

        {/* Duration */}
        {durationDisplay && (
          <span className="text-xs tracking-[-0.07em] text-muted-foreground/40 flex-shrink-0">
            {durationDisplay}
          </span>
        )}

        {/* Chevron — matches reasoning disclosure */}
        {hasDetail && (
          <ChevronRight
            className={cn(
              'w-3.5 h-3.5 text-muted-foreground/40 flex-shrink-0 transition-transform duration-200',
              isOpen && 'rotate-90'
            )}
          />
        )}
      </button>

      {/* Batch processing progress bar */}
      {tool.progress && tool.status === 'running' && (
        <div className="pl-6 pr-2.5 -mx-2.5 pb-1.5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
              {tool.progress.phase === 'planning' && 'Analyzing document types...'}
              {tool.progress.phase === 'extracting' && `Processing ${tool.progress.total} documents`}
              {tool.progress.phase === 'verifying' && 'Verifying extracted data...'}
              {tool.progress.phase === 'synthesizing' && 'Generating analysis and report...'}
            </span>
            {tool.progress.phase === 'extracting' && (
              <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground tabular-nums">
                {tool.progress.completed}/{tool.progress.total} ({Math.round((tool.progress.completed / tool.progress.total) * 100)}%)
              </span>
            )}
          </div>
          {tool.progress.phase === 'extracting' && (
            <>
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-foreground/30 rounded-full transition-[width] duration-500 ease-out"
                  style={{ width: `${(tool.progress.completed / tool.progress.total) * 100}%` }}
                />
              </div>
              {tool.progress.current_file && (
                <span className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground/40 truncate block">
                  {tool.progress.current_file}
                </span>
              )}
            </>
          )}
        </div>
      )}

      {/* Expandable content — same animation style as reasoning disclosure */}
      <div
        style={{
          maxHeight: isOpen ? '500px' : '0px',
          overflow: 'hidden',
          transition: 'max-height 200ms ease-out, opacity 200ms ease-out',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="pt-1 pb-1 pl-3 ml-3 border-l border-border/40 space-y-1.5">
          {/* Result preview */}
          {tool.result_preview && (
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed">
              {tool.result_preview}
            </p>
          )}

          {/* Error */}
          {tool.error && (
            <p className="text-xs font-normal tracking-[-0.07em] text-red-500/70 leading-relaxed">
              {tool.error}
            </p>
          )}

          {/* Reasoning */}
          {tool.reasoning && (
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/60 italic leading-relaxed">
              {tool.reasoning}
            </p>
          )}

          {/* Calculator expression */}
          {tool.expression && (
            <p className="text-xs font-normal tracking-[-0.07em] text-foreground/80 leading-relaxed font-mono">
              {tool.expression} = {tool.result}
            </p>
          )}

          {/* Sources */}
          {tool.sources && tool.sources.length > 0 && (
            <div className="space-y-1">
              {tool.sources.map((source, idx) => {
                const sourceDomain = source.domain || (source.url ? new URL(source.url).hostname : '');
                return (
                  <div key={idx} className="flex items-center gap-2">
                    {sourceDomain && (
                      <img
                        src={`https://www.google.com/s2/favicons?sz=16&domain=${sourceDomain}`}
                        alt=""
                        className="w-3 h-3 flex-shrink-0"
                      />
                    )}
                    {source.url ? (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors truncate"
                      >
                        {source.title || source.url}
                      </a>
                    ) : (
                      <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate">
                        {source.title}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

ToolCallCard.displayName = 'ToolCallCard';

export default ToolCallCard;
