/**
 * Vault React Query Hooks
 * 
 * Data fetching hooks for file storage, folders, and reviews.
 */

import { useMemo } from 'react';
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { vaultApi } from '@/lib/api';
import { getAccessToken } from '@/lib/api/interceptors';
import { useAuthStore, selectCurrentWorkspaceId } from '@/stores/auth/authStore';
import type { FolderCreateRequest, ReviewStartRequest, FileListResponse, VaultFile } from '@/lib/api/types';
import type {
  TrashedFile,
  VaultFileVersion,
  VaultFileAccessRequest,
  VaultFileAccessResponse,
} from '@/lib/api/vault';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const vaultKeys = {
  all: ['vault'] as const,
  files: () => [...vaultKeys.all, 'files'] as const,
  fileList: (folderId?: string) => [...vaultKeys.files(), 'list', folderId] as const,
  file: (id: string) => [...vaultKeys.files(), 'detail', id] as const,
  fileStatus: (id: string) => [...vaultKeys.files(), 'status', id] as const,
  versions: (id: string) => [...vaultKeys.files(), 'versions', id] as const,
  trash: () => [...vaultKeys.all, 'trash'] as const,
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

/** Page size for cursor-paginated file listing. Max per backend contract: 200. */
const VAULT_FILE_PAGE_SIZE = 100;

/**
 * List files in a folder via cursor pagination.
 *
 * v4 Tranche 4 (April 2026) — rewritten from a broken while-loop (which
 * relied on an unused `page` param and forced `has_more: false`) to
 * `useInfiniteQuery`. Callers now get:
 *   - `files`   — flattened across all loaded pages
 *   - `fetchNextPage()` — trigger the next page
 *   - `hasNextPage` + `isFetchingNextPage` — drive the sentinel UI
 *
 * Gated on workspace being ready — prevents fetching with wrong/missing
 * X-Workspace-ID header during the initial auth hydration race.
 */
export function useVaultFiles(folderId?: string) {
  const workspaceId = useAuthStore(selectCurrentWorkspaceId);
  const query = useInfiniteQuery<
    FileListResponse,
    Error,
    InfiniteData<FileListResponse>,
    readonly unknown[],
    string | null
  >({
    queryKey: [...vaultKeys.fileList(folderId), workspaceId],
    queryFn: ({ pageParam }) =>
      vaultApi.listFiles(folderId, {
        cursor: pageParam ?? undefined,
        limit: VAULT_FILE_PAGE_SIZE,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) =>
      lastPage.has_more && lastPage.next_cursor ? lastPage.next_cursor : null,
    enabled: !!getAccessToken() && !!workspaceId,
    staleTime: 30 * 1000,
    placeholderData: (prev) => prev, // Keep prior pages visible during refetch
  });

  const files = useMemo<VaultFile[]>(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  return {
    // Raw infinite query surface — exposed for advanced cache updates
    ...query,
    // Flattened convenience accessor — use this in render paths
    files,
  };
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
 * Get file processing status.
 * v4 April 2026 — prefers `indexing_status` from the new per-file fields,
 * falls back to the legacy `processing_status`. Polls every 3 s while the
 * status is still pending or processing.
 */
export function useFileProcessingStatus(fileId: string) {
  return useQuery({
    queryKey: vaultKeys.fileStatus(fileId),
    queryFn: () => vaultApi.getFile(fileId),
    enabled: !!fileId,
    refetchInterval: (query) => {
      const data = query.state.data as (VaultFile & { processing_status?: string }) | undefined;
      const status = data?.indexing_status ?? data?.processing_status;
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
 * Get folder contents (first page of files + subfolders).
 *
 * v4 Tranche 4 (April 2026) — simplified to fetch only the first page of
 * files. Previously this ran a broken while-loop that terminated after the
 * first page anyway (because `listFiles` forced `has_more: false`). Callers
 * needing full pagination should use `useVaultFiles` (infinite query).
 */
export function useFolderContents(folderId: string) {
  return useQuery({
    queryKey: vaultKeys.folderContents(folderId),
    queryFn: async () => {
      const [firstPage, folders] = await Promise.all([
        vaultApi.listFiles(folderId, { limit: VAULT_FILE_PAGE_SIZE }),
        vaultApi.listFolders(folderId),
      ]);
      return { files: firstPage.items, folders: folders.folders };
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
    queryFn: () => vaultApi.listReviews(),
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

      // v4 Tranche 4 (April 2026) — the file list is now an InfiniteData
      // cache. Prepend the new file to the first page and dedupe in case the
      // user uploaded the same file twice.
      queryClient.setQueryData<InfiniteData<FileListResponse>>(
        [...vaultKeys.fileList(folderId), workspaceId],
        (old) => {
          if (!old) {
            return {
              pages: [{
                items: [newFile],
                total: 1,
                page: 1,
                page_size: VAULT_FILE_PAGE_SIZE,
                has_more: false,
                next_cursor: null,
              }],
              pageParams: [null],
            };
          }
          const [firstPage, ...rest] = old.pages;
          if (!firstPage) {
            return {
              ...old,
              pages: [{
                items: [newFile],
                total: 1,
                page: 1,
                page_size: VAULT_FILE_PAGE_SIZE,
                has_more: false,
                next_cursor: null,
              }],
            };
          }
          const filtered = firstPage.items.filter((f) => f.id !== newFile.id);
          return {
            ...old,
            pages: [
              {
                ...firstPage,
                items: [newFile, ...filtered],
                total: filtered.length + 1,
              },
              ...rest,
            ],
          };
        },
      );

      // Refresh folder list to update file counts
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}


/**
 * Soft-delete a file. Backend moves it to trash with 30-day retention — the
 * user can recover from the Trash view at any point within that window.
 */
export function useDeleteFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: string) => vaultApi.deleteFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.trash() });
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

/**
 * Reindex a failed or unsupported file (admin/owner only).
 * v4 April 2026 — POST /vault/files/{id}/reindex.
 * On success, invalidates file list + status queries so the polling path picks
 * up the new `pending → processing → indexed` transitions.
 */
export function useReindexFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: string) => vaultApi.reindexFile(fileId),
    onSuccess: (_res, fileId) => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.fileStatus(fileId) });
    },
  });
}

// =============================================================================
// V4 APRIL 2026 — TRASH / VERSIONS / ACCESS CONTROL
// =============================================================================

/**
 * List files currently in the vault trash (soft-deleted, pending 30-day purge).
 */
export function useVaultTrash() {
  const workspaceId = useAuthStore(selectCurrentWorkspaceId);
  return useQuery({
    queryKey: [...vaultKeys.trash(), workspaceId],
    enabled: !!workspaceId,
    queryFn: (): Promise<TrashedFile[]> => vaultApi.listTrash(workspaceId ?? undefined),
    staleTime: 30_000,
  });
}

/**
 * Restore a soft-deleted file from trash back to its original folder.
 */
export function useRestoreFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fileId: string) => vaultApi.restoreFile(fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.trash() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
    },
  });
}

/**
 * List all versions for a vault file.
 */
export function useVaultFileVersions(fileId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: vaultKeys.versions(fileId ?? ''),
    enabled: enabled && !!fileId,
    queryFn: (): Promise<VaultFileVersion[]> => vaultApi.listVersions(fileId!),
    staleTime: 60_000,
  });
}

/**
 * Update access control for a vault file.
 */
export function useSetFileAccess() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      fileId,
      request,
    }: {
      fileId: string;
      request: VaultFileAccessRequest;
    }): Promise<VaultFileAccessResponse> => vaultApi.setAccess(fileId, request),
    onSuccess: (_, { fileId }) => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.file(fileId) });
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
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
      // Rename changes the materialised path — every file list under this
      // folder (or its descendants) needs to refetch to pick up the new path.
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
    },
  });
}

/**
 * Rename and/or move a folder via PATCH /vault/folders/{folder_id}.
 * v4 Tranche 4 (April 2026) — combined rename + move in one call. The
 * backend cascades path updates to every descendant folder and file.
 */
export function useUpdateFolder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      folderId,
      updates,
    }: {
      folderId: string;
      updates: { name?: string; parent_id?: string | null };
    }) => vaultApi.updateFolder(folderId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vaultKeys.folders() });
      queryClient.invalidateQueries({ queryKey: vaultKeys.files() });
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
