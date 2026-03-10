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
import type { Folder, VaultFile } from '@/lib/api/types';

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

  // Compute per-folder file counts from actual files data (backend file_count
  // can be stale/zero, so we derive the real count client-side).
  const folderFileCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const allFiles = filesData?.items || [];
    for (const file of allFiles) {
      if (file.folder_id) {
        counts[file.folder_id] = (counts[file.folder_id] || 0) + 1;
      }
    }
    return counts;
  }, [filesData]);

  const folders = useMemo(() => {
    return (foldersData?.folders || []).map((folder) => {
      const adapted = adaptFolder(folder);
      // Override itemCount with real count when we have files data
      const realFileCount = folderFileCounts[folder.folder_id];
      if (realFileCount !== undefined) {
        adapted.itemCount = realFileCount + (folder.subfolder_count || 0);
      }
      return adapted;
    });
  }, [foldersData, folderFileCounts]);

  const files = useMemo(() => {
    return (filesData?.items || []).map(adaptFile);
  }, [filesData]);

  const rootFolders = useMemo(() => {
    return folders.filter((f) => !f.parent_id);
  }, [folders]);

  // Filter folders by search query
  const filteredFolders = useMemo(() => {
    if (!searchQuery) return rootFolders;
    const query = searchQuery.toLowerCase();
    return rootFolders.filter((f) => f.name.toLowerCase().includes(query));
  }, [rootFolders, searchQuery]);

  // Sort files
  const sortedFiles = useMemo(() => {
    const sorted = [...files];
    sorted.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'date':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'type':
          comparison = a.mimeType.localeCompare(b.mimeType);
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    return sorted;
  }, [files, sortBy, sortOrder]);

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const navigateToFolder = useCallback((folder: AdaptedFolder | null) => {
    if (folder) {
      setCurrentFolder(folder.id);
      setBreadcrumb([...breadcrumb, { id: folder.id, name: folder.name }]);
    } else {
      setCurrentFolder(null);
      setBreadcrumb([]);
    }
    clearSelection();
  }, [setCurrentFolder, setBreadcrumb, breadcrumb, clearSelection]);

  const navigateUp = useCallback(() => {
    if (breadcrumb.length > 1) {
      const newBreadcrumb = breadcrumb.slice(0, -1);
      const parentId = newBreadcrumb[newBreadcrumb.length - 1]?.id || null;
      setCurrentFolder(parentId);
      setBreadcrumb(newBreadcrumb);
    } else {
      setCurrentFolder(null);
      setBreadcrumb([]);
    }
    clearSelection();
  }, [breadcrumb, setCurrentFolder, setBreadcrumb, clearSelection]);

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

  const uploadFile = useCallback(async (file: File, targetFolderId?: string) => {
    const tempId = `upload_${Date.now()}_${file.name}`;
    
    // Add to UI tracking
    addUpload({
      file_id: tempId,
      file_name: file.name,
      progress: 0,
      status: 'uploading',
    });

    try {
      const response = await uploadFileMutation.mutateAsync({
        file,
        folderId: targetFolderId || currentFolderId || undefined,
        onProgress: (progress) => {
          updateUploadProgress(tempId, progress);
        },
      });
      
      // Check the backend processing status in the response
      if (response && response.status === 'failed') {
        const errorMsg = response.message || 'File processing failed on the server';
        console.warn('[Vault] Upload processing failed:', errorMsg);
        setUploadStatus(tempId, 'error', errorMsg);
        // Auto-dismiss error after 8 seconds
        setTimeout(() => removeUpload(tempId), 8000);
        return;
      }

      setUploadStatus(tempId, 'completed');
      
      // Remove after delay
      setTimeout(() => removeUpload(tempId), 3000);
    } catch (error) {
      setUploadStatus(tempId, 'error', (error as Error).message);
      // Auto-dismiss error after 8 seconds
      setTimeout(() => removeUpload(tempId), 8000);
    }
  }, [
    addUpload,
    uploadFileMutation,
    currentFolderId,
    updateUploadProgress,
    setUploadStatus,
    removeUpload,
  ]);

  const uploadFiles = useCallback(async (files: File[], targetFolderId?: string) => {
    for (const file of files) {
      await uploadFile(file, targetFolderId);
    }
  }, [uploadFile]);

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
