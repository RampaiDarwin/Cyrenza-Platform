/**
 * VaultTrash
 *
 * Lists soft-deleted vault files for the current workspace (v4 April 2026).
 * Users can restore files back to their original folder or let the backend
 * purge them automatically after 30 days.
 *
 * Visual language matches `Vault.tsx` / `FolderView.tsx`:
 *   - `h-full overflow-y-auto ... bg-background` outer + `max-w-7xl` inner
 *   - Flex-based list primitive (no HTML tables, no rounded containers)
 *   - `text-xs font-normal tracking-[-0.025em]` column headers (never uppercase)
 *   - Icon buttons use `p-1.5 rounded` — no pill borders
 */

import React from 'react';
import { Trash2, RotateCcw, Loader2, AlertCircle, FileText } from 'lucide-react';
import { useVaultTrash, useRestoreFile } from '@/hooks/useVault';
import { notify } from '@/lib/notify';

function formatBytes(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function formatRelativeDate(iso: string): string {
  try {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  } catch {
    return iso;
  }
}

function daysUntilPurge(deletedAt: string): number {
  try {
    const deleted = new Date(deletedAt).getTime();
    const purgeAt = deleted + 30 * 24 * 60 * 60 * 1000;
    const remaining = Math.ceil((purgeAt - Date.now()) / (1000 * 60 * 60 * 24));
    return Math.max(0, remaining);
  } catch {
    return 0;
  }
}

export function VaultTrash() {
  const { data: trashedFiles, isLoading, error } = useVaultTrash();
  const restoreFile = useRestoreFile();

  const handleRestore = async (fileId: string, filename: string) => {
    try {
      await restoreFile.mutateAsync(fileId);
      notify.success(`Restored "${filename}".`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to restore file.',
      );
    }
  };

  const files = trashedFiles ?? [];

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-all duration-300 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Description — matches Vault.tsx description line */}
        <p className="text-sm font-normal tracking-[-0.025em] mb-6 text-muted-foreground">
          Soft-deleted files — restore within 30 days before permanent deletion.
        </p>

        <div className="w-full">
          {/* Header row — title + count (mirrors FolderView folder header) */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                Trash
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                {files.length} {files.length === 1 ? 'file' : 'files'}
              </span>
            </div>
          </div>

          {/* Retention banner — matches FolderView error-banner pattern (no rounded) */}
          <div className="mb-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
              <span className="text-xs font-normal tracking-[-0.025em] text-amber-900 dark:text-amber-200 flex-1">
                Files are permanently deleted 30 days after they enter the trash. Restore them
                now to recover without loss.
              </span>
            </div>
          </div>

          {/* Body */}
          {isLoading && (
            <div className="flex items-center justify-center gap-2 py-16">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                Loading trash…
              </span>
            </div>
          )}

          {error && !isLoading && (
            <div className="text-center py-20 border bg-muted/50 border-border">
              <p className="text-sm font-normal tracking-[-0.025em] text-red-500">
                Failed to load trashed files.
              </p>
            </div>
          )}

          {!isLoading && !error && files.length === 0 && (
            <div className="text-center py-20 border bg-muted/50 border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <Trash2 className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">
                Trash is empty
              </h3>
              <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto text-muted-foreground">
                Deleted files appear here and can be restored within 30 days.
              </p>
            </div>
          )}

          {!isLoading && !error && files.length > 0 && (
            <div>
              {/* Column header — mirrors FolderView header row */}
              <div className="flex items-center gap-3 px-3 py-2 border-b border-border">
                <div className="w-8 flex-shrink-0" /> {/* Icon spacer */}
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    Name
                  </span>
                </div>
                <div className="flex items-center gap-6 flex-shrink-0">
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground w-20 text-right">
                    Size
                  </span>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground w-28 text-right">
                    Deleted by
                  </span>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground w-24 text-right">
                    Deleted
                  </span>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground w-20 text-right">
                    Purge in
                  </span>
                </div>
                <div className="w-8 flex-shrink-0" /> {/* Actions spacer */}
              </div>

              {/* File rows */}
              <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
                {files.map((file) => {
                  const daysLeft = daysUntilPurge(file.deleted_at);
                  const purgeColor =
                    daysLeft <= 3
                      ? 'text-red-500'
                      : daysLeft <= 7
                      ? 'text-amber-500'
                      : 'text-muted-foreground';

                  return (
                    <div
                      key={file.file_id}
                      className="group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-accent"
                    >
                      {/* File icon — matches FolderView w-8 h-8 rounded bg-muted */}
                      <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 rounded bg-muted">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                      </div>

                      {/* Filename */}
                      <div className="flex-1 min-w-0">
                        <span
                          className="text-sm font-normal tracking-[-0.025em] truncate block text-foreground"
                          title={file.filename}
                        >
                          {file.filename}
                        </span>
                      </div>

                      {/* Meta columns — match FolderView fixed-width pattern */}
                      <div className="flex items-center gap-6 flex-shrink-0">
                        <span className="text-xs font-normal tracking-[-0.025em] w-20 text-right text-muted-foreground">
                          {formatBytes(file.size_bytes)}
                        </span>
                        <span
                          className="text-xs font-normal tracking-[-0.025em] w-28 text-right text-muted-foreground truncate"
                          title={file.deleted_by}
                        >
                          {file.deleted_by}
                        </span>
                        <span className="text-xs font-normal tracking-[-0.025em] w-24 text-right text-muted-foreground">
                          {formatRelativeDate(file.deleted_at)}
                        </span>
                        <span className={`text-xs font-normal tracking-[-0.025em] w-20 text-right ${purgeColor}`}>
                          {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                        </span>
                      </div>

                      {/* Restore action — matches FolderView icon-button style */}
                      <div className="flex items-center flex-shrink-0 w-8">
                        <button
                          type="button"
                          onClick={() => handleRestore(file.file_id, file.filename)}
                          disabled={restoreFile.isPending}
                          className="p-1.5 rounded transition-colors hover:bg-accent text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Restore file"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VaultTrash;
