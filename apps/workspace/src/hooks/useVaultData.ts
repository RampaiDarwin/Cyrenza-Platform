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
import type { Folder, VaultFile, VaultIndexingStatus } from '@/lib/api/types';
import {
  NotFoundError,
  RateLimitError,
  UploadByteBudgetError,
  UploadLockedError,
} from '@/lib/api/errors';
import { notify } from '@/lib/notify';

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
  /** v4 April 2026 — access control level (defaults to `workspace` when absent) */
  accessLevel?: 'workspace' | 'restricted' | 'confidential';
  allowedUsers?: string[];
  /** v4 April 2026 — granular indexing state for the status chip + retry */
  indexingStatus?: VaultIndexingStatus;
  indexedAt?: string | null;
  indexingError?: string | null;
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
  accessLevel: file.access_level,
  allowedUsers: file.allowed_users,
  indexingStatus: file.indexing_status,
  indexedAt: file.indexed_at ?? null,
  indexingError: file.error_message ?? null,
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

  // Fetch files for current folder.
  // v4 Tranche 4 (April 2026) — now cursor-paginated via useInfiniteQuery.
  // `files` is flattened across pages; `fetchNextPage` / `hasNextPage` /
  // `isFetchingNextPage` drive the FolderView sentinel for infinite scroll.
  const {
    files: filesList,
    isLoading: isFilesLoading,
    error: filesError,
    refetch: refetchFiles,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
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
    return filesList.map(adaptFile);
  }, [filesList]);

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

      // Snap the progress bar to 100% on success — no artificial delay.
      updateUploadProgress(tempId, 100);

      if (response && response.status === 'failed') {
        const errorMsg = response.message || 'File processing failed on the server';
        setUploadStatus(tempId, 'error', errorMsg);
        return;
      }

      setUploadStatus(tempId, 'completed');
      setTimeout(() => removeUpload(tempId), 3000);
    } catch (error) {
      // v4 April 2026 — HTTP 423 Locked during GDPR purge. Surface a clear
      // message instead of a generic "Upload failed" — the user needs to
      // cancel or wait out the purge, not retry the upload.
      if (error instanceof UploadLockedError) {
        setUploadStatus(tempId, 'error', 'Account deletion in progress — uploads paused.');
        notify.error(
          'Your account is being deleted. Uploads are paused until deletion is cancelled or completes.',
          { duration: 8000 },
        );
        return;
      }

      // v4 Tranche 5 (April 2026) — byte-budget 429. Axis-aware copy so the
      // user knows whether it's their personal limit or the tenant cap.
      if (error instanceof UploadByteBudgetError) {
        const copy =
          error.detail.axis === 'user'
            ? "You've hit your personal upload limit. Try again in a minute."
            : 'Your team has hit the shared upload limit. Try again in a minute.';
        setUploadStatus(tempId, 'error', copy);
        notify.error(copy, { duration: 8000 });
        return;
      }

      // v4 Tranche 4 (April 2026) — strict 404 semantics on upload. The
      // folder we're trying to upload into was deleted by someone else.
      // Previously the backend silently fell back to root (the "files
      // disappear" bug). Now we surface a clear error.
      if (error instanceof NotFoundError) {
        const copy = 'Folder no longer exists — it may have been deleted.';
        setUploadStatus(tempId, 'error', copy);
        notify.error(copy, { duration: 8000 });
        return;
      }

      // v4 Tranche 4 (April 2026) — concurrent-upload 429. 8 in-flight cap
      // per user; the retry-after header suggests a short wait (~5s).
      if (error instanceof RateLimitError) {
        const copy = 'Too many uploads in flight. Try again shortly.';
        setUploadStatus(tempId, 'error', copy);
        return;
      }

      setUploadStatus(tempId, 'error', (error as Error).message);
    }
  }, [uploadFileMutation, updateUploadProgress, setUploadStatus, removeUpload]);

  const uploadFile = useCallback(async (file: File, targetFolderId?: string) => {
    const tempId = `upload_${Date.now()}_${file.name}`;
    const resolvedFolderId = targetFolderId || currentFolderId || undefined;

    addUpload({
      file_id: tempId,
      file_name: file.name,
      file,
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
        file,
        progress: 0,
        status: 'pending',
        folder_id: resolvedFolderId,
      });
      return { file, tempId };
    });

    // Upload with a bounded concurrency pool. The backend caps in-flight
    // uploads at 8 per user, so a pool of 5 parallelizes hard (total ≈ the
    // slowest few, not the sum) while staying under the cap. Each file still
    // flows through uploadSingleFile, preserving per-file progress + the
    // axis-aware error handling.
    const CONCURRENCY = 5;
    let cursor = 0;
    const worker = async () => {
      while (cursor < entries.length) {
        const i = cursor++;
        const { file, tempId } = entries[i];
        await uploadSingleFile(file, tempId, resolvedFolderId);
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, entries.length) }, () => worker()),
    );
  }, [addUpload, uploadSingleFile, currentFolderId]);

  // Re-run a failed upload using the File retained on the pinned error row.
  const retryUpload = useCallback(async (tempId: string) => {
    const entry = useVaultUIStore.getState().uploads.get(tempId);
    if (!entry?.file) return;
    setUploadStatus(tempId, 'pending');
    updateUploadProgress(tempId, 0);
    await uploadSingleFile(entry.file, tempId, entry.folder_id);
  }, [uploadSingleFile, setUploadStatus, updateUploadProgress]);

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
    // v4 Tranche 4 (April 2026) — surfaced separately so the FolderView
    // can render a "folder not found" banner when the file list 404s
    // (unknown folder_id). Previously this was masked as an empty list.
    filesError,
    foldersError,
    // Cursor-based infinite pagination for the file list.
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,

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
    retryUpload,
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
