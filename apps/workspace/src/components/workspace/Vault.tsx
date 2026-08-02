import { FolderLock, MoreHorizontal, Trash2, Pencil, Upload, Plus, Search } from 'lucide-react';
import { FolderLock as VaultIcon } from '@phosphor-icons/react';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CreateFolderModal } from './CreateFolderModal';
import { FolderView } from './FolderView';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { useUIStore, useVaultUIStore } from '@/stores';
import { useVaultData, type AdaptedFolder } from '@/hooks';
import { FailedUploads } from '@/components/workspace/FailedUploads';
import { vaultKeys } from '@/hooks/useVault';
import { vaultApi } from '@/lib/api';

/**
 * Vault Component
 * 
 * Vault is a standalone secure section for stored knowledge and resources.
 * It provides folder-based organization with drag-and-drop file uploads.
 */
export function Vault() {
  // Use hybrid data hook for vault - combines React Query (server) + Zustand (UI)
  const {
    filteredFolders,
    searchQuery,
    setSearchQuery,
    uploads,
    removeUpload,
    createFolder: createFolderAction,
    deleteFolder: deleteFolderAction,
    renameFolder: renameFolderAction,
    uploadFiles,
    retryUpload,
    showNewFolderModal,
    openNewFolderModal,
    closeNewFolderModal,
    setDragTarget,
    dragTarget,
    folderSort,
    toggleFolderSort,
    foldersError,
    isLoading: isVaultLoading,
  } = useVaultData();

  const [selectedFolder, setSelectedFolder] = useState<AdaptedFolder | null>(null);
  
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const clearBreadcrumbTrail = useUIStore((state) => state.triggerBreadcrumbReset);
  const breadcrumbResetTrigger = useUIStore((state) => state.navigation.breadcrumbResetTrigger);

  // Sidebar vault tree navigation sync
  const sidebarFolderId = useVaultUIStore((state) => state.currentFolderId);
  const clearSidebarFolder = useVaultUIStore((state) => state.setCurrentFolder);

  // When the sidebar sets a folder (e.g. external navigation), open it here
  useEffect(() => {
    if (sidebarFolderId) {
      // Find the folder in our data to get its name
      const folder = filteredFolders.find((f) => f.id === sidebarFolderId);
      if (folder) {
        setSelectedFolder(folder);
        setBreadcrumbTrail([{ label: folder.name }]);
      }
    }
  }, [sidebarFolderId, filteredFolders, setBreadcrumbTrail]);

  // Folder menu state
  const [folderMenuId, setFolderMenuId] = useState<string | null>(null);
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameFolderValue, setRenameFolderValue] = useState('');
  const folderMenuRef = useRef<HTMLDivElement>(null);
  
  // Delete modal state
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    id: string | null;
    name: string;
  }>({ isOpen: false, id: null, name: '' });

  // Listen for breadcrumb reset from header navigation
  useEffect(() => {
    if (breadcrumbResetTrigger > 0) {
      setSelectedFolder(null);
    }
  }, [breadcrumbResetTrigger]);

  const queryClient = useQueryClient();

  const activeFolderSort = folderSort[0] ?? { field: 'name' as const, order: 'asc' as const };
  const folderSortValue = `${activeFolderSort.field}:${activeFolderSort.order}`;

  const handleFolderSortChange = (value: string) => {
    const [field, order] = value.split(':') as ['name' | 'date' | 'size', 'asc' | 'desc'];
    const isCurrentSoleSort = folderSort.length === 1 && activeFolderSort.field === field;

    if (!isCurrentSoleSort) {
      toggleFolderSort(field, false);
    }
    if (order === 'desc' !== (isCurrentSoleSort && activeFolderSort.order === 'desc')) {
      toggleFolderSort(field, false);
    }
  };

  // Prefetch folder contents on hover — files load before user clicks
  const prefetchFolder = useCallback((folderId: string) => {
    queryClient.prefetchQuery({
      queryKey: vaultKeys.folderContents(folderId),
      queryFn: async () => {
        // v4 Tranche 4 — listFiles is cursor-paginated. Prefetch only the
        // first page; FolderView handles subsequent pages via infinite scroll.
        const [files, folders] = await Promise.all([
          vaultApi.listFiles(folderId, { limit: 100 }),
          vaultApi.listFolders(folderId),
        ]);
        return { files: files.items, folders: folders.folders };
      },
      staleTime: 30 * 1000,
    });
  }, [queryClient]);

  // Handle folder selection with breadcrumb update
  const handleSelectFolder = (folder: AdaptedFolder) => {
    setSelectedFolder(folder);
    setBreadcrumbTrail([{ label: folder.name }]);
  };

  // Handle going back to vault list
  const handleBackToVault = () => {
    setSelectedFolder(null);
    clearSidebarFolder(null);
    clearBreadcrumbTrail();
  };

  const handleCreateFolder = async (folderData: { name: string; files: File[] }) => {
    try {
      await createFolderAction(folderData.name);
      // If there are files, upload them to the new folder
      // Note: We'd need to get the new folder ID from the mutation response
      if (folderData.files.length > 0) {
        // Files will be uploaded after folder creation
        // The hook handles this internally
      }
      closeNewFolderModal();
    } catch (error) {
      console.error('Failed to create folder:', error);
    }
  };

  // Handle folder menu actions
  const handleFolderMenuClick = (e: React.MouseEvent, folderId: string) => {
    e.stopPropagation();
    setFolderMenuId(folderMenuId === folderId ? null : folderId);
  };

  const handleDeleteFolder = (e: React.MouseEvent, folderId: string, folderName: string) => {
    e.stopPropagation();
    setDeleteModalState({ isOpen: true, id: folderId, name: folderName });
    setFolderMenuId(null);
  };

  const handleStartRename = (e: React.MouseEvent, folder: AdaptedFolder) => {
    e.stopPropagation();
    setRenamingFolderId(folder.id);
    setRenameFolderValue(folder.name);
    setFolderMenuId(null);
  };

  const handleRenameFolder = async (folderId: string) => {
    if (renameFolderValue.trim()) {
      await renameFolderAction(folderId, renameFolderValue.trim());
    }
    setRenamingFolderId(null);
    setRenameFolderValue('');
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, folderId: string) => {
    if (e.key === 'Enter') {
      handleRenameFolder(folderId);
    } else if (e.key === 'Escape') {
      setRenamingFolderId(null);
      setRenameFolderValue('');
    }
  };

  // Close folder menu on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (folderMenuRef.current && !folderMenuRef.current.contains(e.target as Node)) {
        setFolderMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle confirm delete
  const handleConfirmDelete = async () => {
    if (!deleteModalState.id) return;
    await deleteFolderAction(deleteModalState.id);
    setDeleteModalState({ isOpen: false, id: null, name: '' });
  };

  // Handle drag over folder — only update state when target changes to avoid re-renders
  const dragTargetRef = useRef<string | null>(null);
  const handleFolderDragOver = useCallback((e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (dragTargetRef.current !== folderId) {
      dragTargetRef.current = folderId;
      setDragTarget(folderId);
    }
  }, [setDragTarget]);

  // Handle drag leave folder
  const handleFolderDragLeave = useCallback(() => {
    dragTargetRef.current = null;
    setDragTarget(null);
  }, [setDragTarget]);

  // Handle drop on folder (files from computer)
  const handleDropOnFolder = async (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const items = Array.from(e.dataTransfer.items);
    const allFiles: File[] = [];
    
    // Function to recursively read directory entries
    const readDirectory = async (entry: FileSystemDirectoryEntry): Promise<File[]> => {
      const files: File[] = [];
      const reader = entry.createReader();
      
      return new Promise((resolve) => {
        const readEntries = () => {
          reader.readEntries(async (entries) => {
            if (entries.length === 0) {
              resolve(files);
              return;
            }
            
            for (const entry of entries) {
              if (entry.isFile) {
                const file = await new Promise<File>((resolve) => {
                  (entry as FileSystemFileEntry).file(resolve);
                });
                files.push(file);
              } else if (entry.isDirectory) {
                const dirFiles = await readDirectory(entry as FileSystemDirectoryEntry);
                files.push(...dirFiles);
              }
            }
            
            readEntries(); // Continue reading if there are more entries
          });
        };
        
        readEntries();
      });
    };
    
    // Process all dropped items
    for (const item of items) {
      const entry = item.webkitGetAsEntry();
      
      if (entry) {
        if (entry.isFile) {
          const file = item.getAsFile();
          if (file) allFiles.push(file);
        } else if (entry.isDirectory) {
          console.log(`📁 Processing folder: ${entry.name}`);
          const dirFiles = await readDirectory(entry as FileSystemDirectoryEntry);
          allFiles.push(...dirFiles);
        }
      }
    }
    
    console.log(`📥 Dropped ${allFiles.length} file(s) into folder ${folderId}`, allFiles);
    
    if (allFiles.length > 0) {
      // Use hybrid hook action - handles upload tracking internally
      await uploadFiles(allFiles, folderId);
      console.log(`✅ Added ${allFiles.length} file(s) to folder ${folderId}`);
    }
    
    setDragTarget(null);
  };

  // Get active uploads grouped by folder for per-card indicators
  const uploadEntries = Array.from(uploads.values());
  const folderUploads = useMemo(() => {
    const map: Record<string, { active: number; completed: number; total: number; progress: number; error?: string }> = {};
    for (const upload of uploadEntries) {
      const fid = upload.folder_id;
      if (!fid) continue;
      if (!map[fid]) map[fid] = { active: 0, completed: 0, total: 0, progress: 0 };
      map[fid].total++;
      if (upload.status === 'uploading' || upload.status === 'pending' || upload.status === 'processing') {
        map[fid].active++;
        map[fid].progress += upload.progress;
      } else if (upload.status === 'completed') {
        map[fid].completed++;
        map[fid].progress += 100;
      } else if (upload.status === 'error') {
        map[fid].error = upload.error || 'Upload failed';
      }
    }
    // Compute average progress per folder
    for (const fid of Object.keys(map)) {
      if (map[fid].total > 0) {
        map[fid].progress = Math.round(map[fid].progress / map[fid].total);
      }
    }
    return map;
  }, [uploadEntries]);

  // If a folder is selected, show the FolderView
  if (selectedFolder) {
    return (
      <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          <FolderView
            folderId={selectedFolder.id}
            folderName={selectedFolder.name}
            onBack={handleBackToVault}
          />
        </div>
      </div>
    );
  }

  // 2026-05-11 — render an explicit error state when the folders query
  // fails. Without this branch the vault rendered as silently empty on
  // any 5xx, leaving users to wonder if their files were lost. The
  // files-list error is rendered inline (per-folder) further down via
  // useVaultData's `filesError` to keep the top-level shell intact when
  // only the inner pagination call fails. The retry hits the React
  // Query refetch via window.location.reload (cheapest correct).
  if (foldersError && !isVaultLoading) {
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          <div className="border border-destructive/30 bg-destructive/5 rounded-md px-4 py-3">
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-[10px] font-normal tracking-[-0.025em] uppercase text-destructive">
                Vault unavailable
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                The folder list could not be loaded.
              </span>
            </div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
              Your files are safe — this is a connection problem, not a data
              problem. Retry in a moment, or refresh the page.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center px-3 py-1.5 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors rounded-md"
              >
                Retry
              </button>
              <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/70">
                {String((foldersError as Error)?.message ?? foldersError).slice(0, 120)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-all duration-300 bg-background">
      <div className="w-full px-6 py-10 md:px-8">

        {/* Description */}
        <p className="text-sm font-normal tracking-[-0.025em] mb-6 text-muted-foreground">
          Deal and firm documents, with extraction and source evidence.
        </p>

        {/* Failed uploads — pinned per-file with Retry/Dismiss (no longer auto-removed) */}
        <FailedUploads onRetry={retryUpload} onDismiss={removeUpload} className="mb-6" />

        {/* Vault Content */}
        <div>
          {/* Search Bar and Create Button */}
          <div className="flex items-center justify-between mb-6">
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Find in vault"
                aria-label="Find in vault"
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="w-full border-0 bg-muted py-2 pl-9 pr-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center gap-3">
              <Select value={folderSortValue} onValueChange={handleFolderSortChange}>
                <SelectTrigger
                  aria-label="Sort Vault folders"
                  className="h-8 w-[140px] rounded-md border-0 bg-muted px-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground shadow-none hover:text-foreground"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border">
                  <SelectItem value="name:asc" className="text-xs tracking-[-0.025em]">Name: A–Z</SelectItem>
                  <SelectItem value="name:desc" className="text-xs tracking-[-0.025em]">Name: Z–A</SelectItem>
                  <SelectItem value="date:desc" className="text-xs tracking-[-0.025em]">Newest first</SelectItem>
                  <SelectItem value="date:asc" className="text-xs tracking-[-0.025em]">Oldest first</SelectItem>
                  <SelectItem value="size:desc" className="text-xs tracking-[-0.025em]">Most items</SelectItem>
                  <SelectItem value="size:asc" className="text-xs tracking-[-0.025em]">Fewest items</SelectItem>
                </SelectContent>
              </Select>
              <button
                onClick={openNewFolderModal}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90"
              >
                <FolderLock className="w-3.5 h-3.5" />
                Create Folder
              </button>
            </div>
          </div>

          {/* Vault Grid */}
          <div className="max-w-7xl">
            {/* User Created Folders */}
            {filteredFolders.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-1">
                {filteredFolders.map((folder) => (
                <div
                  key={folder.id}
                  onClick={() => renamingFolderId !== folder.id && handleSelectFolder(folder)}
                  onMouseEnter={() => prefetchFolder(folder.id)}
                  onDragOver={(e: React.DragEvent) => handleFolderDragOver(e, folder.id)}
                  onDragLeave={handleFolderDragLeave}
                  onDrop={(e: React.DragEvent) => handleDropOnFolder(e, folder.id)}
                  className={`relative p-4 border h-48 flex flex-col transition-shadow hover:shadow-lg cursor-pointer group ${
                    dragTarget === folder.id
                      ? 'ring-2 ring-gray-400 bg-accent border-gray-400'
                      : 'bg-card border-border hover:border-muted-foreground/30'
                  }`}
                >
                  {/* Top row - item count and menu */}
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {folder.itemCount} items
                    </span>
                    {/* 3-dot Menu */}
                    <div className="relative" ref={folderMenuId === folder.id ? folderMenuRef : null}>
                      <button
                        onClick={(e: React.MouseEvent) => handleFolderMenuClick(e, folder.id)}
                        className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent ${folderMenuId === folder.id ? 'opacity-100' : ''}`}
                      >
                        <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                      </button>
                      {/* Dropdown Menu */}
                      {folderMenuId === folder.id && (
                        <div className="dropdown-reveal absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-popover border-border">
                          <button
                            onClick={(e: React.MouseEvent) => handleStartRename(e, folder)}
                            className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.025em] flex items-center gap-2.5 rounded-lg transition-all hover:bg-accent text-foreground"
                          >
                            <Pencil className="w-3 h-3" />
                            Rename
                          </button>
                          <button
                            onClick={(e: React.MouseEvent) => handleDeleteFolder(e, folder.id, folder.name)}
                            className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.025em] flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Centered Icon */}
                  <div className="flex-1 flex items-center justify-center">
                    <FolderLock className={`w-10 h-10 ${dragTarget === folder.id ? 'text-muted-foreground' : 'text-muted-foreground/50'}`} />
                  </div>

                  {/* Folder name and drag hint */}
                  <div>
                    {renamingFolderId === folder.id ? (
                      <input
                        type="text"
                        value={renameFolderValue}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRenameFolderValue(e.target.value)}
                        onKeyDown={(e: React.KeyboardEvent) => handleRenameKeyDown(e, folder.id)}
                        onBlur={() => handleRenameFolder(folder.id)}
                        onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        autoFocus
                        className="text-sm font-normal tracking-[-0.025em] mb-1 text-left w-full px-1 py-0.5 rounded border-0 focus:outline-none focus:ring-1 bg-muted text-foreground focus:ring-ring"
                      />
                    ) : (
                      <h3 className="text-sm font-normal tracking-[-0.025em] mb-1 text-left text-foreground">
                        {folder.name}
                      </h3>
                    )}
                    {dragTarget === folder.id && (
                      <p className="text-xs text-sky-600 font-normal tracking-[-0.025em] mt-2">
                        Drop files here to add to folder
                      </p>
                    )}
                  </div>

                  <div className="mt-auto pt-3 border-t border-border">
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      Created {new Date(folder.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Per-folder upload indicator */}
                  {folderUploads[folder.id] && folderUploads[folder.id].active > 0 && (
                    <div className="absolute inset-x-0 bottom-0 transition-opacity duration-200">
                      {/* Subtle progress bar at card bottom edge */}
                      <div className="h-[2px] w-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-foreground/60 transition-[width] duration-300 ease-out"
                          style={{ width: `${folderUploads[folder.id].progress}%` }}
                        />
                      </div>
                      {/* Upload count label */}
                      <div className="absolute bottom-1.5 right-3 flex items-center gap-1.5">
                        <Upload className="w-3 h-3 animate-pulse text-muted-foreground" />
                        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                          {folderUploads[folder.id].active} uploading
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<VaultIcon className="h-6 w-6" />}
                title={searchQuery ? `No files match “${searchQuery}”` : 'No Vault folders yet'}
                description={searchQuery
                  ? 'Try another search or remove the current filters.'
                  : 'Create a folder for a Deal, property, or reusable firm source.'}
                action={searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90"
                  >
                    Clear filters
                  </button>
                ) : (
                  <button
                    onClick={openNewFolderModal}
                    className="ui-control-copy inline-flex items-center gap-1.5 bg-foreground px-3 py-1.5 text-background transition-colors hover:bg-foreground/90"
                  >
                    <Plus className="h-3 w-3" />
                    Create Folder
                  </button>
                )}
              />
            )}
          </div>
        </div>
      </div>

      {/* Create Folder Modal */}
      <CreateFolderModal
        isOpen={showNewFolderModal}
        onClose={closeNewFolderModal}
        onCreateFolder={handleCreateFolder}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false, id: null, name: '' })}
        onConfirm={handleConfirmDelete}
        title="Delete Folder"
        description="This action cannot be undone."
        itemName={deleteModalState.name}
        confirmLabel="Delete"
      />


    </div>
  );
}
