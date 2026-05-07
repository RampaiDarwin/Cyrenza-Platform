/**
 * VaultTree - Sidebar folder/file tree for the Vault
 * 
 * Displays vault folders and files as a collapsible tree view
 * within the workspace sidebar. Compact, minimal design with
 * smooth expand/collapse animations.
 */

import { useCallback, useMemo } from 'react';

import {
  ChevronRight,
  Folder,
  FolderOpen,
  FileText,
  FileImage,
  FileSpreadsheet,
  File,
  Plus,
  Trash2,
} from 'lucide-react';
import { useVaultFolders, useVaultFiles } from '@/hooks/useVault';
import { useVaultUIStore } from '@/stores';
import { cn } from '@/lib/utils';
import type { Folder as FolderType, VaultFile } from '@/lib/api/types';

// =============================================================================
// FILE ICON HELPER
// =============================================================================

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return FileImage;
  if (mimeType.includes('spreadsheet') || mimeType.includes('csv') || mimeType.includes('excel')) return FileSpreadsheet;
  if (mimeType.includes('pdf') || mimeType.includes('text') || mimeType.includes('document')) return FileText;
  return File;
}

// =============================================================================
// TREE FOLDER ITEM
// =============================================================================


interface TreeFolderItemProps {
  folder: FolderType;
  depth: number;
  onNavigate: (folderId: string, folderName: string) => void;
  onFileClick?: (file: VaultFile) => void;
}

function TreeFolderItem({ folder, depth, onNavigate, onFileClick }: TreeFolderItemProps) {
  const expandedFolderIds = useVaultUIStore((s) => s.expandedFolderIds);
  const toggleFolderExpanded = useVaultUIStore((s) => s.toggleFolderExpanded);
  const currentFolderId = useVaultUIStore((s) => s.currentFolderId);
  const isExpanded = expandedFolderIds.has(folder.folder_id);
  const isActive = currentFolderId === folder.folder_id;

  // Fetch subfolders only when expanded
  const { data: subFoldersData } = useVaultFolders(isExpanded ? folder.folder_id : undefined);
  // Fetch files only when expanded — v4 Tranche 4 (April 2026): infinite
  // query exposes a `files` array flattened across loaded pages. The tree
  // only shows the first page for preview purposes; clicking the folder
  // navigates into FolderView which has full infinite scroll.
  const { files } = useVaultFiles(isExpanded ? folder.folder_id : undefined);

  const subFolders = subFoldersData?.folders || [];

  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFolderExpanded(folder.folder_id);
  }, [folder.folder_id, toggleFolderExpanded]);

  const handleNavigate = useCallback(() => {
    // Expand the folder in the tree when navigating
    if (!isExpanded) {
      toggleFolderExpanded(folder.folder_id);
    }
    onNavigate(folder.folder_id, folder.name);
  }, [folder.folder_id, folder.name, onNavigate, isExpanded, toggleFolderExpanded]);

  const hasChildren = (folder.subfolder_count || 0) > 0 || folder.file_count > 0;
  const FolderIcon = isExpanded ? FolderOpen : Folder;

  return (
    <div>
      <button
        onClick={handleNavigate}
        className={cn(
          "w-full flex items-center gap-1 py-[3px] pr-2 text-left transition-colors duration-150 rounded-sm group",
          isActive
            ? "bg-accent text-foreground"
            : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
        )}
        style={{ paddingLeft: `${depth * 12 + 4}px` }}
      >
        {/* Chevron — smooth rotation */}
        <span
          onClick={handleToggle}
          className={cn(
            "w-4 h-4 flex items-center justify-center flex-shrink-0 rounded-sm",
            hasChildren ? "hover:bg-accent cursor-pointer" : "opacity-0"
          )}
        >
          {hasChildren && (
            <ChevronRight
              className="w-3 h-3 transition-transform duration-200 ease-out"
              style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}
            />
          )}
        </span>

        {/* Folder icon */}
        <FolderIcon className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground" />

        {/* Name */}
        <span className="text-xs font-normal tracking-[-0.07em] truncate flex-1">
          {folder.name}
        </span>

        {/* Count badge */}
        {folder.file_count > 0 && (
          <span className="text-xs text-muted-foreground/60 flex-shrink-0">
            {folder.file_count}
          </span>
        )}
      </button>

      {/* Children */}
      {isExpanded && (
        <div>
          {subFolders.map((sub) => (
            <TreeFolderItem
              key={sub.folder_id}
              folder={sub}
              depth={depth + 1}
              onNavigate={onNavigate}
              onFileClick={onFileClick}
            />
          ))}
          {files.map((file) => (
            <TreeFileItem
              key={file.id}
              file={file}
              depth={depth + 1}
              onClick={onFileClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// TREE FILE ITEM
// =============================================================================

interface TreeFileItemProps {
  file: VaultFile;
  depth: number;
  onClick?: (file: VaultFile) => void;
}

function TreeFileItem({ file, depth, onClick }: TreeFileItemProps) {
  const FileIcon = getFileIcon(file.mime_type);

  const handleClick = useCallback(() => {
    onClick?.(file);
  }, [file, onClick]);

  return (
    <button
      onClick={handleClick}
      className={cn(
        "w-full flex items-center gap-1 py-[3px] pr-2 text-left transition-colors duration-150 rounded-sm cursor-pointer",
        "text-muted-foreground hover:text-foreground hover:bg-accent/50"
      )}
      style={{ paddingLeft: `${depth * 12 + 4 + 16}px` }}
    >
      <FileIcon className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground/70" />
      <span className="text-xs font-normal tracking-[-0.07em] truncate">
        {file.name}
      </span>
    </button>
  );
}

// =============================================================================
// VAULT TREE (main export)
// =============================================================================

interface VaultTreeProps {
  onNavigateToFolder: (folderId: string, folderName: string) => void;
  onNavigateToFile?: (file: VaultFile) => void;
  onCreateFolder: () => void;
  /** Navigate to the Trash view (v4 April 2026 soft-delete) */
  onNavigateToTrash?: () => void;
}

export function VaultTree({
  onNavigateToFolder,
  onNavigateToFile,
  onCreateFolder,
  onNavigateToTrash,
}: VaultTreeProps) {
  const { data: foldersData, isLoading } = useVaultFolders();

  const rootFolders = useMemo(() => {
    return (foldersData?.folders || []).filter((f) => !f.parent_id);
  }, [foldersData]);

  // Don't render anything while the folder list is still loading — keeps the
  // sidebar stable during hydration.
  if (isLoading) {
    return null;
  }

  // Hide the folders section header when there are fewer than 2 folders so
  // the sidebar stays compact, but still render the Trash link underneath.
  const showFolders = rootFolders.length >= 2;

  return (
    <div className="py-1">
      {showFolders && (
        <>
          {/* Tree header with add button */}
          <div className="flex items-center justify-between px-3 mb-1">
            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/60 uppercase">
              Folders
            </span>
            <button
              onClick={onCreateFolder}
              className="p-0.5 rounded-sm hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
              title="New folder"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Folder tree */}
          <div className="px-1">
            {rootFolders.map((folder) => (
              <TreeFolderItem
                key={folder.folder_id}
                folder={folder}
                depth={0}
                onNavigate={onNavigateToFolder}
                onFileClick={onNavigateToFile}
              />
            ))}
          </div>
        </>
      )}

      {/* Trash link (v4 April 2026) — always rendered so users can reach
          soft-deleted files regardless of whether they have multiple folders. */}
      {onNavigateToTrash && (
        <div className="px-1 mt-0.5">
          <button
            onClick={onNavigateToTrash}
            className={cn(
              'w-full flex items-center gap-1 py-[3px] pr-2 text-left transition-colors duration-150 rounded-sm',
              'text-muted-foreground hover:text-foreground hover:bg-accent/50',
            )}
            style={{ paddingLeft: '20px' }}
            title="Files older than 30 days are permanently deleted"
          >
            <Trash2 className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground/70" />
            <span className="text-xs font-normal tracking-[-0.07em] truncate">Trash</span>
          </button>
        </div>
      )}
    </div>
  );
}
