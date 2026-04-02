/**
 * useVaultData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for the Vault component. This is the recommended pattern for new components.
 *
 * Usage:
 * ```tsx
 * const { folders, files, isLoading, ... } = useVaultData();
 * ```
 */

import { useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useVaultFolders,
  useVaultFiles,
  useCreateFolder,
  useRenameFolder,
  useDeleteFolder,
  useUploadFile,
  useDeleteFile,
  useMoveFile,
  vaultKeys,
} from './useVault';
import { useVaultUIStore } from '@/stores';
import type { SortLevel, FolderSortField, FileSortField } from '@/stores/vault/vaultUIStore';
import type { Folder, VaultFile } from '@/lib/api/types';

// =============================================================================
// MULTI-SORT COMPARATOR
// =============================================================================

/**
 * Builds a stable comparator from an ordered list of sort levels.
 * Each level is evaluated in priority order; ties fall through to the next level.
 */
function useComparator<T>(
  sortLevels: SortLevel<string>[],
  compareField: (a: T, b: T, field: string) => number,
): (a: T, b: T) => number {
  return useMemo(() => {
    return (a: T, b: T) => {
      for (const { field, order } of sortLevels) {
        const cmp = compareField(a, b, field);
        if (cmp !== 0) return order === 'asc' ? cmp : -cmp;
      }
      return 0;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortLevels]);
}

// =============================================================================
// ADAPTED TYPES (for component compatibility)
// =============================================================================

export interface AdaptedFolder extends Folder {
  id: string;
  itemCount: number;
  createdAt: string;
}

export interface AdaptedFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  folderId?: string;
  url?: string;
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// ADAPTERS
// =============================================================================

const adaptFolder = (folder: Folder): AdaptedFolder => ({
  ...folder,
  id: folder.folder_id,
  itemCount: folder.file_count + (folder.subfolder_count || 0),
  createdAt: folder.created_at,
});

const adaptFile = (file: VaultFile): AdaptedFile => ({
  id: file.id,
  name: file.name,
  mimeType: file.mime_type,
  size: file.size,
  folderId: file.folder_id,
  url: file.url,
  createdAt: file.created_at,
  updatedAt: file.updated_at,
});

// =============================================================================
// HOOK
// =============================================================================

export function useVaultData(folderId?: string) {
  const queryClient = useQueryClient();

  // ---------------------------------------------------------------------------
  // SERVER STATE (React Query)
  // ---------------------------------------------------------------------------

  // Fetch folders
  const {
    data: foldersData,
    isLoading: isFoldersLoading,
    error: foldersError,
    refetch: refetchFolders,
  } = useVaultFolders();

  // Fetch files for current folder
  const {
    data: filesData,
    isLoading: isFilesLoading,
    error: filesError,
    refetch: refetchFiles,
  } = useVaultFiles(folderId);

  // ---------------------------------------------------------------------------
  // CLIENT STATE (Zustand UI Store)
  // ---------------------------------------------------------------------------

  const {
    currentFolderId,
    setCurrentFolder,
    selectedFileIds,
    selectedFolderIds,
    selectFile,
    deselectFile,
    toggleFileSelection,
    clearSelection,
    selectAll,
    isDragging,
    setDragging,
    dragTarget,
    setDragTarget,
    uploads,
    addUpload,
    updateUploadProgress,
    setUploadStatus,
    removeUpload,
    viewMode,
    setViewMode,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    folderSort,
    fileSort,
    toggleFolderSort,
    toggleFileSort,
    clearFolderSort,
    clearFileSort,
    searchQuery,
    setSearchQuery,
    showNewFolderModal,
    openNewFolderModal,
    closeNewFolderModal,
    showRenameModal,
    renamingItemId,
    openRenameModal,
    closeRenameModal,
    showDeleteConfirm,
    deletingItemIds,
    openDeleteConfirm,
    closeDeleteConfirm,
    breadcrumb,
    setBreadcrumb,
  } = useVaultUIStore();

  // ---------------------------------------------------------------------------
  // MUTATIONS
  // ---------------------------------------------------------------------------

  const createFolderMutation = useCreateFolder();
  const renameFolderMutation = useRenameFolder();
  const deleteFolderMutation = useDeleteFolder();
  const uploadFileMutation = useUploadFile();
  const deleteFileMutation = useDeleteFile();
  const moveFileMutation = useMoveFile();

  // ---------------------------------------------------------------------------
  // ADAPTED DATA
  // ---------------------------------------------------------------------------

  const folders = useMemo(() => {
    return (foldersData?.folders || []).map(adaptFolder);
  }, [foldersData]);

  const files = useMemo(() => {
    return (filesData?.items || []).map(adaptFile);
  }, [filesData]);

  const rootFolders = useMemo(() => {
    return folders.filter((f) => !f.parent_id);
  }, [folders]);

  // Multi-sort comparator for folders
  const compareFolders = useComparator<AdaptedFolder>(folderSort, (a, b, field) => {
    switch (field) {
      case 'name': return a.name.localeCompare(b.name);
      case 'date': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'size': return a.itemCount - b.itemCount;
      default: return 0;
    }
  });

  // Filter and sort folders
  const filteredFolders = useMemo(() => {
    let result = rootFolders;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((f) => f.name.toLowerCase().includes(query));
    }
    return [...result].sort(compareFolders);
  }, [rootFolders, searchQuery, compareFolders]);

  // Multi-sort comparator for files
  const compareFiles = useComparator<AdaptedFile>(fileSort, (a, b, field) => {
    switch (field) {
      case 'name': return a.name.localeCompare(b.name);
      case 'date': return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'size': return a.size - b.size;
      case 'type': return a.mimeType.localeCompare(b.mimeType);
      default: return 0;
    }
  });

  // Sort files
  const sortedFiles = useMemo(() => {
    return [...files].sort(compareFiles);
  }, [files, compareFiles]);

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const navigateToFolder = useCallback((folder: AdaptedFolder | null) => {
    if (folder) {
      setCurrentFolder(folder.id);
      // Read breadcrumb directly from store to avoid stale closure
      const current = useVaultUIStore.getState().breadcrumb;
      setBreadcrumb([...current, { id: folder.id, name: folder.name }]);
    } else {
      setCurrentFolder(null);
      setBreadcrumb([]);
    }
    clearSelection();
  }, [setCurrentFolder, setBreadcrumb, clearSelection]);

  const navigateUp = useCallback(() => {
    // Read breadcrumb directly from store to avoid stale closure
    const current = useVaultUIStore.getState().breadcrumb;
    if (current.length > 1) {
      const newBreadcrumb = current.slice(0, -1);
      const parentId = newBreadcrumb[newBreadcrumb.length - 1]?.id || null;
      setCurrentFolder(parentId);
      setBreadcrumb(newBreadcrumb);
    } else {
      setCurrentFolder(null);
      setBreadcrumb([]);
    }
    clearSelection();
  }, [setCurrentFolder, setBreadcrumb, clearSelection]);

  const createFolder = useCallback(async (name: string, parentId?: string) => {
    await createFolderMutation.mutateAsync({ name, parent_id: parentId });
    closeNewFolderModal();
  }, [createFolderMutation, closeNewFolderModal]);

  const renameFolder = useCallback(async (folderId: string, newName: string) => {
    await renameFolderMutation.mutateAsync({ folderId, name: newName });
    closeRenameModal();
  }, [renameFolderMutation, closeRenameModal]);

  const deleteFolder = useCallback(async (folderId: string) => {
    await deleteFolderMutation.mutateAsync(folderId);
    closeDeleteConfirm();
  }, [deleteFolderMutation, closeDeleteConfirm]);

  const uploadSingleFile = useCallback(async (
    file: File,
    tempId: string,
    resolvedFolderId: string | undefined,
  ) => {
    const startTime = Date.now();

    // Mark as actively uploading
    setUploadStatus(tempId, 'uploading');

    try {
      const response = await uploadFileMutation.mutateAsync({
        file,
        folderId: resolvedFolderId,
        onProgress: (progress) => {
          updateUploadProgress(tempId, progress);
        },
      });

      // Ensure the progress bar stays visible for at least 1.5s
      const elapsed = Date.now() - startTime;
      const minDisplayMs = 1500;
      if (elapsed < minDisplayMs) {
        updateUploadProgress(tempId, 100);
        await new Promise((r) => setTimeout(r, minDisplayMs - elapsed));
      }

      if (response && response.status === 'failed') {
        const errorMsg = response.message || 'File processing failed on the server';
        setUploadStatus(tempId, 'error', errorMsg);
        setTimeout(() => removeUpload(tempId), 8000);
        return;
      }

      setUploadStatus(tempId, 'completed');
      setTimeout(() => removeUpload(tempId), 3000);
    } catch (error) {
      setUploadStatus(tempId, 'error', (error as Error).message);
      setTimeout(() => removeUpload(tempId), 8000);
    }
  }, [uploadFileMutation, updateUploadProgress, setUploadStatus, removeUpload]);

  const uploadFile = useCallback(async (file: File, targetFolderId?: string) => {
    const tempId = `upload_${Date.now()}_${file.name}`;
    const resolvedFolderId = targetFolderId || currentFolderId || undefined;

    addUpload({
      file_id: tempId,
      file_name: file.name,
      progress: 0,
      status: 'uploading',
      folder_id: resolvedFolderId,
    });

    await uploadSingleFile(file, tempId, resolvedFolderId);
  }, [addUpload, uploadSingleFile, currentFolderId]);

  const uploadFiles = useCallback(async (files: File[], targetFolderId?: string) => {
    const resolvedFolderId = targetFolderId || currentFolderId || undefined;

    // Register all files in the tracker upfront so the UI shows the total count
    const entries = files.map((file, i) => {
      const tempId = `upload_${Date.now()}_${i}_${file.name}`;
      addUpload({
        file_id: tempId,
        file_name: file.name,
        progress: 0,
        status: 'pending',
        folder_id: resolvedFolderId,
      });
      return { file, tempId };
    });

    // Upload sequentially
    for (const { file, tempId } of entries) {
      await uploadSingleFile(file, tempId, resolvedFolderId);
    }
  }, [addUpload, uploadSingleFile, currentFolderId]);

  const deleteFile = useCallback(async (fileId: string) => {
    await deleteFileMutation.mutateAsync(fileId);
    deselectFile(fileId);
  }, [deleteFileMutation, deselectFile]);

  const deleteSelectedFiles = useCallback(async () => {
    const fileIds = Array.from(selectedFileIds);
    for (const fileId of fileIds) {
      await deleteFileMutation.mutateAsync(fileId);
    }
    clearSelection();
    closeDeleteConfirm();
  }, [selectedFileIds, deleteFileMutation, clearSelection, closeDeleteConfirm]);

  const moveFile = useCallback(async (fileId: string, targetFolderId: string | null) => {
    await moveFileMutation.mutateAsync({ fileId, folderId: targetFolderId });
  }, [moveFileMutation]);

  const refresh = useCallback(() => {
    refetchFolders();
    refetchFiles();
  }, [refetchFolders, refetchFiles]);

  const invalidateVault = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: vaultKeys.all });
  }, [queryClient]);

  // ---------------------------------------------------------------------------
  // RETURN
  // ---------------------------------------------------------------------------

  return {
    // Server State (from React Query)
    folders,
    rootFolders,
    filteredFolders,
    files,
    sortedFiles,
    isLoading: isFoldersLoading || isFilesLoading,
    isLoadingFolders: isFoldersLoading,
    isLoadingFiles: isFilesLoading,
    error: foldersError || filesError,

    // Client State (from Zustand)
    currentFolderId,
    selectedFileIds,
    selectedFolderIds,
    isDragging,
    dragTarget,
    uploads,
    viewMode,
    sortBy,
    sortOrder,
    folderSort,
    fileSort,
    searchQuery,
    showNewFolderModal,
    showRenameModal,
    renamingItemId,
    showDeleteConfirm,
    deletingItemIds,
    breadcrumb,

    // Navigation Actions
    navigateToFolder,
    navigateUp,
    setCurrentFolder,

    // Selection Actions
    selectFile,
    deselectFile,
    toggleFileSelection,
    clearSelection,
    selectAll: (fileIds: string[]) => selectAll(fileIds),

    // Drag & Drop Actions
    setDragging,
    setDragTarget,

    // Upload Actions
    uploadFile,
    uploadFiles,
    addUpload,
    updateUploadProgress,
    setUploadStatus,
    removeUpload,

    // View Actions
    setViewMode,
    setSortBy,
    setSortOrder,
    toggleFolderSort,
    toggleFileSort,
    clearFolderSort,
    clearFileSort,
    setSearchQuery,

    // Modal Actions
    openNewFolderModal,
    closeNewFolderModal,
    openRenameModal,
    closeRenameModal,
    openDeleteConfirm,
    closeDeleteConfirm,

    // CRUD Actions
    createFolder,
    renameFolder,
    deleteFolder,
    deleteFile,
    deleteSelectedFiles,
    moveFile,

    // Refresh
    refresh,
    invalidateVault,

    // Mutation states
    isCreating: createFolderMutation.isPending,
    isRenaming: renameFolderMutation.isPending,
    isDeleting: deleteFolderMutation.isPending,
    isUploading: uploadFileMutation.isPending,
    isMoving: moveFileMutation.isPending,
  };
}
