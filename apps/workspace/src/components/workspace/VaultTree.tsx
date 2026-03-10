/**
 * VaultTree - Sidebar folder/file tree for the Vault
 * 
 * Displays vault folders and files as a collapsible tree view
 * within the workspace sidebar. Compact, minimal design with
 * smooth expand/collapse animations.
 */

import { useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  FileText,
  FileImage,
  FileSpreadsheet,
  File,
  Plus,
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

// Animation variants for expand/collapse
const childrenVariants = {
  collapsed: { height: 0, opacity: 0, overflow: 'hidden' as const },
  expanded: { height: 'auto', opacity: 1, overflow: 'hidden' as const },
};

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
  // Fetch files only when expanded
  const { data: filesData } = useVaultFiles(isExpanded ? folder.folder_id : undefined);

  const subFolders = subFoldersData?.folders || [];
  const files = filesData?.items || [];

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
        <span className="text-[11px] font-normal tracking-tight truncate flex-1">
          {folder.name}
        </span>

        {/* Count badge */}
        {folder.file_count > 0 && (
          <span className="text-[10px] text-muted-foreground/60 flex-shrink-0">
            {folder.file_count}
          </span>
        )}
      </button>

      {/* Children — animated expand/collapse */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="children"
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            variants={childrenVariants}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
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
          </motion.div>
        )}
      </AnimatePresence>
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
      <span className="text-[11px] font-normal tracking-tight truncate">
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
}

export function VaultTree({ onNavigateToFolder, onNavigateToFile, onCreateFolder }: VaultTreeProps) {
  const { data: foldersData, isLoading } = useVaultFolders();

  const rootFolders = useMemo(() => {
    return (foldersData?.folders || []).filter((f) => !f.parent_id);
  }, [foldersData]);

  // Only show tree when there are multiple folders
  if (isLoading || rootFolders.length < 2) {
    return null;
  }

  return (
    <div className="py-1">
      {/* Tree header with add button */}
      <div className="flex items-center justify-between px-3 mb-1">
        <span className="text-[10px] font-medium tracking-tight text-muted-foreground/60 uppercase">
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
        {rootFolders.length === 0 ? (
          <div className="px-3 py-2">
            <p className="text-[11px] text-muted-foreground/50 font-normal tracking-tight">
              No folders yet
            </p>
          </div>
        ) : (
          rootFolders.map((folder) => (
            <TreeFolderItem
              key={folder.folder_id}
              folder={folder}
              depth={0}
              onNavigate={onNavigateToFolder}
              onFileClick={onNavigateToFile}
            />
          ))
        )}
      </div>
    </div>
  );
}
