/**
 * Vault React Query Hooks
 * 
 * Data fetching hooks for file storage, folders, and reviews.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vaultApi } from '@/lib/api';
import { getAccessToken } from '@/lib/api/interceptors';
import { useAuthStore, selectCurrentWorkspaceId } from '@/stores/auth/authStore';
import type { FolderCreateRequest, ReviewStartRequest, FileListResponse, VaultFile } from '@/lib/api/types';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const vaultKeys = {
  all: ['vault'] as const,
  files: () => [...vaultKeys.all, 'files'] as const,
  fileList: (folderId?: string) => [...vaultKeys.files(), 'list', folderId] as const,
  file: (id: string) => [...vaultKeys.files(), 'detail', id] as const,
  fileStatus: (id: string) => [...vaultKeys.files(), 'status', id] as const,
  folders: () => [...vaultKeys.all, 'folders'] as const,
  folderList: (parentId?: string) => [...vaultKeys.folders(), 'list', parentId] as const,
  folder: (id: string) => [...vaultKeys.folders(), 'detail', id] as const,
  folderContents: (id: string) => [...vaultKeys.folders(), 'contents', id] as const,
  reviews: () => [...vaultKeys.all, 'reviews'] as const,
  reviewList: () => [...vaultKeys.reviews(), 'list'] as const,
  review: (id: string) => [...vaultKeys.reviews(), 'detail', id] as const,
  search: (query: string) => [...vaultKeys.all, 'search', query] as const,
};

// =============================================================================
// FILE QUERIES
// =============================================================================

/**
 * List ALL files in a folder (auto-paginates).
 * Gated on workspace being ready — prevents fetching with wrong/missing
 * X-Workspace-ID header during the initial auth hydration race.
 */
export function useVaultFiles(folderId?: string) {
  const workspaceId = useAuthStore(selectCurrentWorkspaceId);
  return useQuery({
    queryKey: [...vaultKeys.fileList(folderId), workspaceId],
    queryFn: async (): Promise<FileListResponse> => {
      const pageSize = 100;
      let page = 1;
      let allItems: VaultFile[] = [];
      let hasMore = true;

      while (hasMore) {
        const result = await vaultApi.listFiles(folderId, page, pageSize);
        allItems = allItems.concat(result.items);
        hasMore = result.has_more;
        page++;
      }

      return { items: allItems, total: allItems.length, page: 1, page_size: allItems.length, has_more: false };
    },
    enabled: !!getAccessToken() && !!workspaceId,
    staleTime: 30 * 1000,       // 30s — files don't change that fast
    placeholderData: (prev) => prev, // Keep showing previous data while refetching
  });
}

/**
 * Get file metadata
 */
export function useVaultFile(fileId: string) {
  return useQuery({
    queryKey: vaultKeys.file(fileId),
    queryFn: () => vaultApi.getFile(fileId),
    enabled: !!fileId,
  });
}

/**
 * Get file processing status
 */
export function useFileProcessingStatus(fileId: string) {
  return useQuery({
    queryKey: vaultKeys.fileStatus(fileId),
    queryFn: () => vaultApi.getFile(fileId),
    enabled: !!fileId,
    refetchInterval: (query) => {
      // Poll while processing
      const status = (query.state.data as any)?.processing_status;
      if (status === 'pending' || status === 'processing') {
        return 3000; // Poll every 3 seconds
      }
      return false;
    },
  });
}

// =============================================================================
// FOLDER QUERIES
// =============================================================================

/**
 * List folders
 */
export function useVaultFolders(parentId?: string) {
  const workspaceId = useAuthStore(selectCurrentWorkspaceId);
  return useQuery({
    queryKey: [...vaultKeys.folderList(parentId), workspaceId],
    queryFn: () => vaultApi.listFolders(parentId),
    enabled: !!getAccessToken() && !!workspaceId,
    staleTime: 60 * 1000,       // 1 min — folders change rarely
    placeholderData: (prev) => prev,
  });
}

/**
 * Get folder details
 */
export function useVaultFolder(folderId: string) {
  return useQuery({
    queryKey: vaultKeys.folder(folderId),
    queryFn: () => vaultApi.getFolder(folderId),
    enabled: !!folderId,
    staleTime: 60 * 1000,
  });
}

/**
 * Get folder contents (files + subfolders)
 */
export function useFolderContents(folderId: string) {
  return useQuery({
    queryKey: vaultKeys.folderContents(folderId),
    queryFn: async () => {
      // Fetch all file pages + folders in parallel
      const pageSize = 100;
      const [firstPage, folders] = await Promise.all([
        vaultApi.listFiles(folderId, 1, pageSize),
        vaultApi.listFolders(folderId),
      ]);

      let allFiles = firstPage.items;
      let page = 2;
      let hasMore = firstPage.has_more;
      while (hasMore) {
        const next = await vaultApi.listFiles(folderId, page, pageSize);
        allFiles = allFiles.concat(next.items);
        hasMore = next.has_more;
        page++;
      }

      return { files: allFiles, folders: folders.folders };
    },
    enabled: !!folderId,
    staleTime: 30 * 1000,
    placeholderData: (prev) => prev,
  });
}

// =============================================================================
// REVIEW QUERIES
// =============================================================================

/**
 * List reviews
 */
export function useVaultReviews(page = 1, pageSize = 20) {
  const workspaceId = useAuthStore(selectCurrentWorkspaceId);
  return useQuery({
    queryKey: [...vaultKeys.reviewList(), workspaceId],
    queryFn: () => vaultApi.listReviews(page, pageSize),
    enabled: !!getAccessToken() && !!workspaceId,
  });
}

/**
 * Get review details
 */
export function useVaultReview(reviewId: string) {
  return useQuery({
    queryKey: vaultKeys.review(reviewId),
    queryFn: () => vaultApi.getReview(reviewId),
    enabled: !!reviewId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === 'pending' || status === 'processing') {
        return 2000;
      }
      return false;
    },
  });
}

// =============================================================================
// FILE MUTATIONS
// =============================================================================

/**
 * Upload a file
 */
export function useUploadFile() {
  const queryClient = useQueryClient();
  const workspaceId = useAuthStore(selectCurrentWorkspaceId);

  return useMutation({
    mutationFn: ({
      file,
      folderId,
      onProgress,
    }: {
      file: File;
      folderId?: string;
      onProgress?: (progress: number) => void;
    }) => vaultApi.uploadFile(file, folderId, undefined, onProgress),
    onSuccess: (response, { folderId }) => {
      // Insert the uploaded file directly into the cache — no refetch needed.
      // The upload 201 response returns the full file object.
      const newFile: VaultFile = {
        id: response.file_id,
        name: response.filename,
        mime_type: response.content_type || 'application/octet-stream',
        size: response.size_bytes || 0,
        folder_id: response.folder_id,
        url: response.download_url,
        created_at: response.uploaded_at || new Date().toISOString(),
        updated_at: response.uploaded_at || new Date().toISOString(),
      };

      // Cache key must match the query key exactly (includes workspaceId)
      queryClient.setQueryData<FileListResponse>(
        [...vaultKeys.fileList(folderId), workspaceId],
        (old) => {
          if (!old) return { items: [newFile], total: 1, page: 1, page_size: 100, has_more: false };
          const filtered = old.items.filter(f => f.id !== newFile.id);
          return { ...old, items: [newFile, ...filtered], total: filtered.length + 1 };
        }
      );

      // Refresh folder list to update file counts
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}


/**
 * Delete a file
 */
export function useDeleteFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: string) => vaultApi.deleteFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}

/**
 * Move file to folder
 */
export function useMoveFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ fileId, folderId }: { fileId: string; folderId: string | null }) =>
      vaultApi.moveFile(fileId, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}

// =============================================================================
// FOLDER MUTATIONS
// =============================================================================

/**
 * Create a folder
 */
export function useCreateFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: FolderCreateRequest) => vaultApi.createFolder(request),
    onSuccess: (_, request) => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folderList(request.parent_id) });
    },
  });
}

/**
 * Rename a folder
 */
export function useRenameFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ folderId, name }: { folderId: string; name: string }) =>
      vaultApi.renameFolder(folderId, name),
    onSuccess: (_, { folderId }) => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folder(folderId) });
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}

/**
 * Delete a folder
 */
export function useDeleteFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (folderId: string) => vaultApi.deleteFolder(folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}

// =============================================================================
// REVIEW MUTATIONS
// =============================================================================

/**
 * Start a document review
 */
export function useStartReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ReviewStartRequest) => vaultApi.startReview(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.reviews() });
    },
  });
}

/**
 * Delete a review
 */
export function useDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: string) => vaultApi.deleteReview(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.reviews() });
    },
  });
}

// =============================================================================
// SEARCH
// =============================================================================

/**
 * Search vault
 */
export function useVaultSearch(query: string, options?: { folderId?: string; fileTypes?: string[] }) {
  return useQuery({
    queryKey: vaultKeys.search(query),
    queryFn: () => vaultApi.search({ query, ...options }),
    enabled: query.length >= 2,
  });
}
