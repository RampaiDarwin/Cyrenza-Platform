import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, XCircle } from 'lucide-react';

interface MessageFooterProps {
  agentName?: string;
  model?: string;
  outputTokens?: number;
  durationMs?: number;
  finishReason?: string;
  className?: string;
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatTokens(tokens: number): string {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`;
  return tokens.toLocaleString();
}

/**
 * Message footer — shows agent, model, usage stats, and finish status.
 */
export const MessageFooter: React.FC<MessageFooterProps> = React.memo(({
  agentName,
  model,
  outputTokens,
  durationMs,
  finishReason,
  className,
}) => {
  const hasUsage = outputTokens != null || durationMs != null;
  const hasContent = agentName || model || hasUsage || (finishReason && finishReason !== 'stop');

  if (!hasContent) return null;

  const isError = finishReason === 'error';
  const isCancelled = finishReason === 'cancelled';

  return (
    <div className={cn('mt-3 pt-2 border-t border-border/30 flex items-center gap-2 flex-wrap', className)}>
      {/* Agent name */}
      {agentName && (
        <span className="text-[11px] tracking-[-0.025em] text-muted-foreground/40">
          {agentName}
        </span>
      )}

      {/* Separator dot */}
      {agentName && (model || hasUsage) && (
        <span className="text-[11px] text-muted-foreground/20">·</span>
      )}

      {/* Model */}
      {model && (
        <span className="text-[11px] tracking-[-0.025em] text-muted-foreground/40">
          {model}
        </span>
      )}

      {/* Usage stats */}
      {hasUsage && (
        <>
          {model && <span className="text-[11px] text-muted-foreground/20">·</span>}
          <span className="text-[11px] tracking-[-0.025em] text-muted-foreground/40">
            {[
              durationMs != null ? formatDuration(durationMs) : null,
              outputTokens != null ? `${formatTokens(outputTokens)} tokens` : null,
            ].filter(Boolean).join(' · ')}
          </span>
        </>
      )}

      {/* Finish reason (only for non-normal) */}
      {isError && (
        <span className="inline-flex items-center gap-1 text-[11px] tracking-[-0.025em] text-red-500/70">
          <AlertCircle className="w-3 h-3" />
          Error
        </span>
      )}
      {isCancelled && (
        <span className="inline-flex items-center gap-1 text-[11px] tracking-[-0.025em] text-muted-foreground/40">
          <XCircle className="w-3 h-3" />
          Cancelled
        </span>
      )}
    </div>
  );
});

MessageFooter.displayName = 'MessageFooter';

export default MessageFooter;
