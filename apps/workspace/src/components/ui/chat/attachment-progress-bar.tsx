/**
 * AttachmentProgressBar
 * 
 * Shows file upload progress in real-time.
 * Minimal, clean window into upload execution.
 */

import React from 'react';
import { UploadSimple as Upload, CheckCircle as CheckCircle2, WarningCircle as AlertCircle, X } from '@phosphor-icons/react';

export interface AttachmentProgress {
  id: string;
  name: string;
  progress: number; // 0-100
  status: 'uploading' | 'completed' | 'error';
  error?: string;
  canRetry?: boolean;
}

interface AttachmentProgressBarProps {
  attachments: AttachmentProgress[];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
}

export const AttachmentProgressBar: React.FC<AttachmentProgressBarProps> = ({
  attachments,
  onRemove,
  onRetry,
}) => {
  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1.5 my-2">
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="border border-border bg-background/50 rounded-lg p-2 space-y-1"
        >
          {/* Header */}
          <div className="flex items-center gap-2">
            {attachment.status === 'uploading' && (
              <Upload className="w-3.5 h-3.5 text-blue-600/70 animate-pulse" />
            )}
            {attachment.status === 'completed' && (
              <CheckCircle2 className="w-3.5 h-3.5 text-green-600/70" />
            )}
            {attachment.status === 'error' && (
              <AlertCircle className="w-3.5 h-3.5 text-red-600/70" />
            )}

            <span className="text-xs text-foreground flex-1 truncate">
              {attachment.name}
            </span>

            {attachment.status === 'uploading' && (
              <span className="text-xs text-muted-foreground/70">
                {attachment.progress}%
              </span>
            )}

            {attachment.canRetry && onRetry && <button type="button" onClick={() => onRetry(attachment.id)} className="ui-control-copy text-xs underline">Retry import</button>}
            {onRemove && attachment.status !== 'uploading' && (
              <button
                type="button"
                aria-label={`Dismiss ${attachment.name}`}
                onClick={() => onRemove(attachment.id)}
                className="ui-control-copy text-muted-foreground hover:text-foreground p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Progress bar */}
          {attachment.status === 'uploading' && (
            <div className="h-0.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600/70 transition-all"
                style={{ width: `${attachment.progress}%` }}
              />
            </div>
          )}

          {/* Error message */}
          {attachment.status === 'error' && attachment.error && (
            <div className="text-xs text-red-600/70">
              {attachment.error}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default AttachmentProgressBar;
