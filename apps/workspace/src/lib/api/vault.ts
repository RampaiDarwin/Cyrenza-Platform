/**
 * Cyrenza Vault API
 * 
 * File storage, folders, and document review endpoints.
 */

import { get, post, put, del, upload, download } from './client';
import { getApiUrl } from '@/lib/env';
import type {
  VaultFile,
  FileListResponse,
  UploadResponse,
  Folder,
  FolderListResponse,
  FolderCreateRequest,
  FolderResponse,
  ReviewStartRequest,
  Review,
  ReviewResponse,
  ReviewListResponse,
  VaultSearchRequest,
  VaultSearchResult,
} from './types';

// =============================================================================
// FIELD MAPPING — Backend → Frontend
// =============================================================================

/**
 * Maps a raw backend file object to the frontend VaultFile interface.
 *
 * Backend returns:  { file_id, filename, content_type, size_bytes, uploaded_at, uploaded_by, status, metadata }
 * Frontend expects: { id, name, mime_type, size, folder_id, url, metadata, created_at, updated_at }
 */
function mapApiFileToVaultFile(raw: Record<string, unknown>): VaultFile {
  return {
    id: (raw.file_id ?? raw.id ?? '') as string,
    name: (raw.filename ?? raw.name ?? '') as string,
    mime_type: (raw.content_type ?? raw.mime_type ?? 'application/octet-stream') as string,
    size: (raw.size_bytes ?? raw.size ?? 0) as number,
    folder_id: (raw.folder_id ?? undefined) as string | undefined,
    url: (raw.url ?? raw.download_url ?? undefined) as string | undefined,
    metadata: (raw.metadata ?? undefined) as Record<string, unknown> | undefined,
    created_at: (raw.uploaded_at ?? raw.created_at ?? new Date().toISOString()) as string,
    updated_at: (raw.updated_at ?? raw.uploaded_at ?? new Date().toISOString()) as string,
  };
}

export const vaultApi = {
  // =========================================================================
  // FILES
  // =========================================================================

  /**
   * List files
   * Backend returns { files, total, page } with backend field names,
   * frontend expects { items, has_more } with VaultFile field names.
   */
  async listFiles(
    folderId?: string,
    page = 1,
    pageSize = 100
  ): Promise<FileListResponse> {
    const params: Record<string, unknown> = { page, page_size: pageSize };
    if (folderId) params.folder_id = folderId;

    // dedupe: false — React Query handles dedup at the query layer.
    const raw = await get<Record<string, unknown>>('/vault/files', params, { dedupe: false });
    const rawFiles = (raw.files ?? raw.items ?? []) as Record<string, unknown>[];
    const items: VaultFile[] = rawFiles.map(mapApiFileToVaultFile);
    const total = (raw.total ?? items.length) as number;

    return { items, total, page, page_size: pageSize, has_more: items.length >= pageSize };
  },

  /**
   * Get file metadata
   */
  async getFile(fileId: string): Promise<VaultFile> {
    const raw = await get<Record<string, unknown>>(`/vault/files/${fileId}`);
    return mapApiFileToVaultFile(raw);
  },

  /**
   * Upload a file
   * @param file - File to upload
   * @param folderId - Optional folder ID to upload to
   * @param metadata - Optional file metadata
   * @param onProgress - Optional progress callback
   * @param chatAttachment - Enable two-phase priority processing for chat attachments
   */
  async uploadFile(
    file: File,
    folderId?: string,
    metadata?: Record<string, unknown>,
    onProgress?: (progress: number) => void,
    chatAttachment?: boolean
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId) formData.append('folder_id', folderId);
    if (metadata) formData.append('metadata', JSON.stringify(metadata));
    if (chatAttachment) formData.append('chat_attachment', 'true');

    return upload<UploadResponse>('/vault/files', formData, onProgress);
  },

  /**
   * Upload a file as a chat attachment with two-phase priority processing
   * Phase 1: Quick text extraction (<3 seconds)
   * Phase 2: Full enrichment (background, 5-30 seconds)
   */
  async uploadChatAttachment(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<UploadResponse> {
    return this.uploadFile(
      file,
      undefined, // No folder - goes to chat-attachments path
      undefined, // No metadata
      onProgress,
      true // Enable two-phase processing
    );
  },

  /**
   * Request a signed URL for direct upload of large files (>100MB).
   * Backend: POST /v1/vault/files/upload-url
   * Returns a pre-signed URL to PUT the file directly to storage.
   */
  async getSignedUploadUrl(
    filename: string,
    contentType: string,
    sizeBytes: number,
    folderId?: string,
    chatAttachment?: boolean
  ): Promise<{ upload_url: string; file_id: string; expires_at: string }> {
    return post('/vault/files/upload-url', {
      filename,
      content_type: contentType,
      size_bytes: sizeBytes,
      ...(folderId && { folder_id: folderId }),
      ...(chatAttachment && { chat_attachment: true }),
    });
  },

  /**
   * Confirm that a signed-URL upload has completed.
   * Backend: POST /v1/vault/files/{file_id}/confirm-upload
   */
  async confirmSignedUpload(fileId: string): Promise<UploadResponse> {
    return post<UploadResponse>(`/vault/files/${fileId}/confirm-upload`, {});
  },

  /**
   * Upload a file directly to a signed URL (bypasses our API server).
   * Uses XMLHttpRequest for progress tracking on the PUT request.
   */
  async uploadToSignedUrl(
    url: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', url);
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            onProgress(Math.round((event.loaded * 100) / event.total));
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Signed upload failed: ${xhr.status} ${xhr.statusText}`));
        }
      });
      xhr.addEventListener('error', () => reject(new Error('Signed upload network error')));
      xhr.addEventListener('abort', () => reject(new Error('Signed upload aborted')));

      xhr.send(file);
    });
  },

  /**
   * Download a file
   */
  async downloadFile(fileId: string): Promise<Blob> {
    return download(`/vault/files/${fileId}/download`);
  },

  /**
   * Delete a file
   */
  async deleteFile(fileId: string): Promise<void> {
    return del(`/vault/files/${fileId}`);
  },

  /**
   * Share a file to another workspace
   * Backend: POST /v1/vault/files/{file_id}/share
   */
  async shareFile(fileId: string, targetWorkspaceId: string): Promise<{ file_id: string; shared_file_id: string }> {
    return post(`/vault/files/${fileId}/share`, { target_workspace_id: targetWorkspaceId });
  },

  /**
   * Get file processing status.
   * Backend requires ?job_id= query param (returned by the upload response).
   * Pass jobId from the UploadResponse; without it the backend returns 422.
   */
  async getFileStatus(fileId: string, jobId?: string): Promise<{
    status: string;
    progress?: number;
    error?: string;
  }> {
    if (!jobId) {
      // Cannot query status without job_id — return a safe unknown status
      // rather than sending a request that will always 422.
      return { status: 'unknown' };
    }
    return get(`/vault/files/${fileId}/status`, { job_id: jobId });
  },

  /**
   * Move file to folder.
   * NOT SUPPORTED: Backend has no move endpoint for files (only GET/DELETE on /vault/files/{id}).
   * Callers should disable this action in the UI until the backend adds it.
   */
  async moveFile(_fileId: string, _folderId: string | null): Promise<VaultFile> {
    throw new Error(
      'moveFile is not supported: /vault/files/{id}/move does not exist on the backend.'
    );
  },

  /**
   * Update file metadata.
   * NOT SUPPORTED: Backend only allows GET/DELETE on /vault/files/{id}.
   * Callers should disable rename/tag actions in the UI until the backend adds an update endpoint.
   */
  async updateFile(_fileId: string, _updates: { name?: string; metadata?: Record<string, unknown> }): Promise<VaultFile> {
    throw new Error(
      'updateFile is not supported: the backend has no file-update endpoint.'
    );
  },

  // =========================================================================
  // FOLDERS
  // =========================================================================

  /**
   * List folders
   */
  async listFolders(parentId?: string): Promise<FolderListResponse> {
    // Only include parent_id when defined — sending parent_id= (empty string)
    // causes the backend to return empty results instead of root folders.
    // workspace_id is sent via X-Workspace-ID header by the interceptor.
    const params: Record<string, unknown> = {};
    if (parentId) params.parent_id = parentId;
    // dedupe: false — same reason as listFiles; React Query deduplicates.
    return get<FolderListResponse>('/vault/folders', Object.keys(params).length > 0 ? params : undefined, { dedupe: false });
  },

  /**
   * Get folder by ID
   */
  async getFolder(folderId: string): Promise<Folder> {
    return get<Folder>(`/vault/folders/${folderId}`);
  },

  /**
   * Create a folder
   */
  async createFolder(request: FolderCreateRequest): Promise<FolderResponse> {
    return post<FolderResponse>('/vault/folders', request);
  },

  /**
   * Rename a folder
   * Backend: PUT /v1/vault/folders/{folder_id}
   */
  async renameFolder(folderId: string, name: string): Promise<Folder> {
    return put<Folder>(`/vault/folders/${folderId}`, { name });
  },

  /**
   * Update folder
   * Backend: PUT /v1/vault/folders/{folder_id}
   */
  async updateFolder(folderId: string, updates: { name?: string; parent_id?: string | null }): Promise<Folder> {
    return put<Folder>(`/vault/folders/${folderId}`, updates);
  },

  /**
   * Get folder contents (files and subfolders)
   * Backend: GET /v1/vault/folders/{folder_id}/contents
   */
  async getFolderContents(folderId: string, page = 1, pageSize = 50): Promise<{
    files: VaultFile[];
    folders: Folder[];
    total: number;
  }> {
    return get(`/vault/folders/${folderId}/contents`, { page, page_size: pageSize });
  },

  /**
   * Move folder to parent
   */
  async moveFolder(folderId: string, parentId: string | null): Promise<Folder> {
    return put<Folder>(`/vault/folders/${folderId}`, { parent_id: parentId });
  },

  /**
   * Delete a folder
   */
  async deleteFolder(folderId: string): Promise<void> {
    return del(`/vault/folders/${folderId}`);
  },

  // =========================================================================
  // REVIEWS
  // =========================================================================

  /**
   * Start a vault review (AI document analysis)
   */
  async startReview(request: ReviewStartRequest): Promise<ReviewResponse> {
    return post<ReviewResponse>('/vault/review', request);
  },

  /**
   * Get review status and results
   */
  async getReview(reviewId: string): Promise<Review> {
    return get<Review>(`/vault/review/${reviewId}`);
  },

  /**
   * List reviews
   */
  async listReviews(page = 1, pageSize = 20): Promise<ReviewListResponse> {
    return get<ReviewListResponse>('/vault/review', { page, page_size: pageSize });
  },

  /**
   * Cancel a review
   */
  async cancelReview(reviewId: string): Promise<void> {
    return del(`/vault/review/${reviewId}`);
  },

  /**
   * Delete a review (alias for cancelReview)
   */
  async deleteReview(reviewId: string): Promise<void> {
    return del(`/vault/review/${reviewId}`);
  },

  /**
   * Export review results
   * Backend: POST /v1/vault/review/{review_id}/export
   */
  async exportReview(reviewId: string, format?: 'pdf' | 'csv' | 'json'): Promise<{ download_url: string }> {
    return post(`/vault/review/${reviewId}/export`, { format });
  },

  /**
   * Get streaming URL for review progress
   */
  getReviewStreamUrl(reviewId: string): string {
    return `${getApiUrl()}/v1/vault/review/${reviewId}/stream`;
  },

  // =========================================================================
  // SEARCH
  // =========================================================================

  /**
   * Search vault files
   * POST /v1/vault/search
   */
  async search(request: VaultSearchRequest): Promise<VaultSearchResult> {
    return post<VaultSearchResult>('/vault/search', request);
  },

};

// Re-export types for convenience
export type { VaultSearchRequest, VaultSearchResult } from './types';
