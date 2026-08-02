'use client';

import { AlertCircle, RefreshCw, X } from 'lucide-react';

import { useVaultUIStore } from '@/stores';
import { cn } from '@/lib/utils';

interface FailedUploadsProps {
  /** When set, only show failures for this folder; otherwise show all. */
  folderId?: string;
  /** Re-run the upload from the File retained on the row. */
  onRetry: (tempId: string) => void;
  /** Drop the row from the tracker. */
  onDismiss: (tempId: string) => void;
  className?: string;
}

/**
 * FailedUploads — pinned, per-file error rows with Retry + Dismiss. Failed
 * uploads are no longer auto-removed (see useVaultData), so this surfaces them
 * with an explicit recovery affordance instead of letting them vanish. Reads the
 * vault upload tracker directly; renders nothing when there are no failures.
 */
export function FailedUploads({ folderId, onRetry, onDismiss, className }: FailedUploadsProps) {
  const uploads = useVaultUIStore((s) => s.uploads);
  const failed = Array.from(uploads.values()).filter(
    (u) => u.status === 'error' && (folderId === undefined || u.folder_id === folderId),
  );

  if (failed.length === 0) return null;

  return (
    <div className={cn('space-y-1', className)} role="alert">
      {failed.map((u) => (
        <div
          key={u.file_id}
          className="flex items-center gap-2 px-3 py-2 border border-destructive/30 bg-destructive/5 rounded-md"
        >
          <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-normal tracking-[-0.025em] text-foreground truncate">{u.file_name}</p>
            <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground truncate">
              {u.error || 'Upload failed'}
            </p>
          </div>
          {u.file && (
            <button
              type="button"
              onClick={() => onRetry(u.file_id)}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors rounded-md shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              Retry
            </button>
          )}
          <button
            type="button"
            onClick={() => onDismiss(u.file_id)}
            aria-label={`Dismiss ${u.file_name}`}
            className="p-1 text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
