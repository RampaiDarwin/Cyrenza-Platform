/**
 * Vault React Query Hooks
 * 
 * Data fetching hooks for file storage, folders, and reviews.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { vaultApi } from '@/lib/api';
import type { FolderCreateRequest, ReviewStartRequest } from '@/lib/api/types';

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
 * List files in a folder
 */
export function useVaultFiles(folderId?: string, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: vaultKeys.fileList(folderId),
    queryFn: () => vaultApi.listFiles(folderId, page, pageSize),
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
  return useQuery({
    queryKey: vaultKeys.folderList(parentId),
    queryFn: () => vaultApi.listFolders(parentId),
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
  });
}

/**
 * Get folder contents (files + subfolders)
 */
export function useFolderContents(folderId: string) {
  return useQuery({
    queryKey: vaultKeys.folderContents(folderId),
    queryFn: async () => {
      const [files, folders] = await Promise.all([
        vaultApi.listFiles(folderId),
        vaultApi.listFolders(folderId),
      ]);
      return { files: files.items, folders: folders.folders };
    },
    enabled: !!folderId,
  });
}

// =============================================================================
// REVIEW QUERIES
// =============================================================================

/**
 * List reviews
 */
export function useVaultReviews(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: vaultKeys.reviewList(),
    queryFn: () => vaultApi.listReviews(page, pageSize),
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
    onSuccess: (_, { folderId }) => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.fileList(folderId) });
      queryClient.invalidateQueries({ queryKey: vaultKeys.folderContents(folderId || '') });
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}

/**
 * Upload multiple files
 */
export function useUploadFiles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      files,
      folderId,
      onProgress,
    }: {
      files: File[];
      folderId?: string;
      onProgress?: (fileIndex: number, progress: number) => void;
    }) => vaultApi.uploadFiles(files, folderId, onProgress),
    onSuccess: (_, { folderId }) => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.fileList(folderId) });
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
