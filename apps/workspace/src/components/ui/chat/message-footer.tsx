import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, XCircle } from 'lucide-react';

interface MessageFooterProps {
  finishReason?: string;
  className?: string;
}

/**
 * Message footer — only renders exceptional completion state.
 */
export const MessageFooter: React.FC<MessageFooterProps> = React.memo(({
  finishReason,
  className,
}) => {
  const isError = finishReason === 'error';
  const isCancelled = finishReason === 'cancelled';
  if (!isError && !isCancelled) return null;

  return (
    <div className={cn('mt-3 pt-2 border-t border-border/30 flex items-center gap-2 flex-wrap', className)}>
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
