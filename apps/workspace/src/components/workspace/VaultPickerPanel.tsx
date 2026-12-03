'use client';

import React, { useState } from 'react';
import { Folder, FileText, CaretRight as ChevronRight, CircleNotch as Loader2, FileXls as FileSpreadsheet, FileCode, FileZip as FileArchive, MusicNotes as Music, Video, File, Image as ImageIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useVaultFolders, useVaultFiles } from '@/hooks/useVault';

/** Match the file-icon mapping used in Vault / Session — real
 *  Office / Adobe logos for known formats, lucide icons otherwise. */
function getFileIcon(fileName: string): {
  logo?: string;
  icon: React.ComponentType<{ className?: string }>;
} {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  if (['doc', 'docx'].includes(ext)) return { logo: '/Logos/microsoft-word.svg', icon: FileText };
  if (['xls', 'xlsx'].includes(ext)) return { logo: '/Logos/microsoft-excel.svg', icon: FileSpreadsheet };
  if (['ppt', 'pptx'].includes(ext)) return { logo: '/Logos/microsoft-powerpoint.svg', icon: FileText };
  if (['one', 'onetoc2'].includes(ext)) return { logo: '/Logos/microsoft-onenote.svg', icon: FileText };
  if (ext === 'pdf') return { logo: '/Logos/adobe-acrobat.svg', icon: FileText };
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp', 'bmp', 'ico'].includes(ext)) return { icon: ImageIcon };
  if (ext === 'csv') return { icon: FileSpreadsheet };
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'html', 'css', 'json', 'xml', 'yaml', 'yml', 'md'].includes(ext)) return { icon: FileCode };
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return { icon: FileArchive };
  if (['mp3', 'wav', 'ogg', 'flac', 'aac'].includes(ext)) return { icon: Music };
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)) return { icon: Video };
  if (ext === 'txt') return { icon: FileText };
  return { icon: File };
}

// =============================================================================
// VAULT PICKER PANEL
// =============================================================================
//
// The visual file/folder picker without modal chrome. Used by:
//   - VaultPickerModal — wraps this in a fixed-positioned modal
//   - The run-workflow dialog — embeds this inline in a Popover so file
//     selection doesn't stack a second modal on top of the run dialog
//
// Folder navigation + file listing semantics are identical to the modal
// version. Selection fires the `onSelect` callback; the parent decides what
// to do (close the popover, swap to a new picker, etc.).
// =============================================================================

interface VaultPickerPanelProps {
  onSelect: (item: {
    type: 'vault_document' | 'vault_folder';
    id: string;
    name: string;
  }) => void;
  mode: 'file' | 'folder' | 'both';
  /** Tailwind classes applied to the outer container — lets the embedder set
   *  width / max-height to fit the surface (popover vs full-width inline). */
  className?: string;
  rootLabel?: string;
}

export function VaultPickerPanel({ onSelect, mode, className, rootLabel = 'Vault' }: VaultPickerPanelProps) {
  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>(undefined);
  const [breadcrumbs, setBreadcrumbs] = useState<{ id?: string; name: string }[]>([
    { name: rootLabel },
  ]);

  const { data: foldersData, isLoading: foldersLoading, error: foldersError } = useVaultFolders(currentFolderId);
  // v4 Tranche 4 (April 2026) — `useVaultFiles` is now an infinite query.
  // The picker only shows the first page; if heavy vaults become a problem
  // we can wire a "Load more" affordance here.
  const { files, isLoading: filesLoading, error: filesError } = useVaultFiles(currentFolderId);

  const folders =
    (foldersData as { folders?: unknown[]; items?: unknown[] } | undefined)?.folders ??
    (foldersData as { folders?: unknown[]; items?: unknown[] } | undefined)?.items ??
    [];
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

  return (
    // Brute-force scrollable structure. The scroll div has an EXPLICIT
    // pixel max-height clamped against viewport so it always engages
    // overflow-y-auto. No reliance on parent flex layout, no Radix CSS
    // variables — just a hard cap that browsers always honour. This works
    // identically in a popover, a modal, or any plain container.
    <div className={cn('bg-popover', className)}>
      {/* Breadcrumbs — fixed natural height (~36px) */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-border text-xs text-muted-foreground overflow-x-auto">
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <ChevronRight className="w-3 h-3 flex-shrink-0" />}
            <button
              onClick={() => navigateToBreadcrumb(idx)}
              className={cn(
                'ui-control-copy   hover:text-foreground transition-colors truncate flex-shrink-0',
                idx === breadcrumbs.length - 1 && 'text-foreground',
              )}
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* Content — explicit, browser-enforced max-height. min(380px, 60vh)
          caps at 380px on roomy screens and shrinks on small viewports so
          the picker never extends past the screen. overflow-y-auto on this
          exact element guarantees the scrollbar engages. */}
      <div className="overflow-y-auto p-2" style={{ maxHeight: 'min(380px, 60vh)' }}>
        {foldersError || filesError ? <p role="alert" className="px-3 py-8 text-sm text-muted-foreground">Existing files could not be loaded. No cached file list is shown.</p> : isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
          </div>
        ) : (
          <div className="space-y-0.5">
            {/* Folders */}
            {(folders as Array<{ id?: string; folder_id?: string; name: string }>).map(
              (folder) => {
                const folderId = (folder.id || folder.folder_id) as string;
                return (
                  <div key={folderId} className="flex items-center gap-2 group">
                    <button
                      onClick={() => navigateToFolder(folderId, folder.name)}
                      className="ui-control-copy flex-1 flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors text-left"
                    >
                      <Folder className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="   text-foreground truncate">
                        {folder.name}
                      </span>
                    </button>
                    {(mode === 'folder' || mode === 'both') && (
                      <button
                        onClick={() =>
                          onSelect({ type: 'vault_folder', id: folderId, name: folder.name })
                        }
                        className="ui-control-copy opacity-0 group-hover:opacity-100 px-2 py-1    rounded border border-border text-foreground hover:bg-muted transition-all"
                      >
                        Select
                      </button>
                    )}
                  </div>
                );
              },
            )}

            {/* Files — real Office / Adobe logos for known formats so the
                picker matches Vault's main folder view at a glance. */}
            {(mode === 'file' || mode === 'both') &&
              (files as Array<{ id?: string; file_id?: string; name?: string; filename?: string }>).map(
                (file) => {
                  const fileId = (file.id || file.file_id) as string;
                  const name = (file.name || file.filename) as string;
                  const fileIcon = getFileIcon(name);
                  const FIcon = fileIcon.icon;
                  return (
                    <button
                      key={fileId}
                      onClick={() => onSelect({ type: 'vault_document', id: fileId, name })}
                      className="ui-control-copy w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors text-left"
                    >
                      {fileIcon.logo ? (
                        <img
                          src={fileIcon.logo}
                          alt=""
                          className="w-4 h-4 flex-shrink-0 object-contain"
                        />
                      ) : (
                        <FIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      )}
                      <span className="   text-foreground truncate">
                        {name}
                      </span>
                    </button>
                  );
                },
              )}

            {(folders as unknown[]).length === 0 && (files as unknown[]).length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-8">
                This folder is empty
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
