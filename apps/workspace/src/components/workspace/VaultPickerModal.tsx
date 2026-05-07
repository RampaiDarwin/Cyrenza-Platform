'use client';

import React, { useState } from 'react';
import { X, Folder, FileText, ChevronRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useVaultFolders, useVaultFiles } from '@/hooks/useVault';

interface VaultPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: { type: 'vault_document' | 'vault_folder'; id: string; name: string }) => void;
  mode: 'file' | 'folder' | 'both';
}

export function VaultPickerModal({ isOpen, onClose, onSelect, mode }: VaultPickerModalProps) {
  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>(undefined);
  const [breadcrumbs, setBreadcrumbs] = useState<{ id?: string; name: string }[]>([{ name: 'Vault' }]);

  const { data: foldersData, isLoading: foldersLoading } = useVaultFolders(currentFolderId);
  // v4 Tranche 4 (April 2026) — `useVaultFiles` is now an infinite query.
  // The picker only shows the first page; heavy vaults are rare in this
  // modal flow, and if needed we can wire a "Load more" button here later.
  const { files, isLoading: filesLoading } = useVaultFiles(currentFolderId);

  if (!isOpen) return null;

  const folders = (foldersData as any)?.folders || (foldersData as any)?.items || [];
  const isLoading = foldersLoading || filesLoading;

  const navigateToFolder = (folderId: string, folderName: string) => {
    setCurrentFolderId(folderId);
    setBreadcrumbs((prev) => [...prev, { id: folderId, name: folderName }]);
  };

  const navigateToBreadcrumb = (index: number) => {
    const crumb = breadcrumbs[index];
    setCurrentFolderId(crumb.id);
    setBreadcrumbs(breadcrumbs.slice(0, index + 1));
  };

  const selectFolder = (folderId: string, name: string) => {
    onSelect({ type: 'vault_folder', id: folderId, name });
    onClose();
  };

  const selectFile = (fileId: string, name: string) => {
    onSelect({ type: 'vault_document', id: fileId, name });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-background border border-border rounded-lg shadow-lg w-[420px] max-h-[480px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground">
            Select from Vault
          </h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Breadcrumbs */}
        <div className="flex items-center gap-1 px-4 py-2 border-b border-border text-xs text-muted-foreground overflow-x-auto">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <ChevronRight className="w-3 h-3 flex-shrink-0" />}
              <button
                onClick={() => navigateToBreadcrumb(idx)}
                className={cn(
                  'font-normal tracking-[-0.07em] hover:text-foreground transition-colors truncate flex-shrink-0',
                  idx === breadcrumbs.length - 1 && 'text-foreground'
                )}
              >
                {crumb.name}
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
            </div>
          ) : (
            <div className="space-y-0.5">
              {/* Folders */}
              {folders.map((folder: any) => (
                <div key={folder.id || folder.folder_id} className="flex items-center gap-2 group">
                  <button
                    onClick={() => navigateToFolder(folder.id || folder.folder_id, folder.name)}
                    className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors text-left"
                  >
                    <Folder className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
                      {folder.name}
                    </span>
                  </button>
                  {(mode === 'folder' || mode === 'both') && (
                    <button
                      onClick={() => selectFolder(folder.id || folder.folder_id, folder.name)}
                      className="opacity-0 group-hover:opacity-100 px-2 py-1 text-[10px] font-normal tracking-[-0.07em] rounded border border-border text-foreground hover:bg-muted transition-all"
                    >
                      Select
                    </button>
                  )}
                </div>
              ))}

              {/* Files */}
              {(mode === 'file' || mode === 'both') && files.map((file: any) => (
                <button
                  key={file.id || file.file_id}
                  onClick={() => selectFile(file.id || file.file_id, file.name || file.filename)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors text-left"
                >
                  <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm font-normal tracking-[-0.07em] text-foreground truncate">
                    {file.name || file.filename}
                  </span>
                </button>
              ))}

              {folders.length === 0 && files.length === 0 && (
                <p className="text-center text-xs text-muted-foreground py-8">This folder is empty</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
