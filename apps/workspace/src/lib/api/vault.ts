/**
 * Cyrenza Vault API
 * 
 * File storage, folders, and document review endpoints.
 */

import { get, post, put, del, upload, download } from './client';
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

export const vaultApi = {
  // =========================================================================
  // FILES
  // =========================================================================

  /**
   * List files
   * Backend returns { files, total }, frontend expects { items, has_more }
   */
  async listFiles(
    folderId?: string,
    page = 1,
    pageSize = 20
  ): Promise<FileListResponse> {
    const raw = await get<Record<string, unknown>>('/vault/files', {
      folder_id: folderId,
      page,
      page_size: pageSize,
    });
    const items = (raw.files ?? raw.items ?? []) as VaultFile[];
    const total = (raw.total as number) ?? items.length;
    const p = (raw.page as number) ?? page;
    const ps = (raw.page_size as number) ?? pageSize;
    return { items, total, page: p, page_size: ps, has_more: p * ps < total };
  },

  /**
   * Get file metadata
   */
  async getFile(fileId: string): Promise<VaultFile> {
    return get<VaultFile>(`/vault/files/${fileId}`);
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

    // Build URL with query params for chat_attachment
    const url = chatAttachment ? '/vault/files?chat_attachment=true' : '/vault/files';
    return upload<UploadResponse>(url, formData, onProgress);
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
   * Upload multiple files
   */
  async uploadFiles(
    files: File[],
    folderId?: string,
    onProgress?: (fileIndex: number, progress: number) => void
  ): Promise<UploadResponse[]> {
    const results: UploadResponse[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const result = await this.uploadFile(
        files[i],
        folderId,
        undefined,
        (progress) => onProgress?.(i, progress)
      );
      results.push(result);
    }
    
    return results;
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
   * Get file processing status
   * Backend: GET /v1/vault/files/{file_id}/status
   */
  async getFileStatus(fileId: string): Promise<{
    status: string;
    progress?: number;
    error?: string;
  }> {
    return get(`/vault/files/${fileId}/status`);
  },

  /**
   * Move file to folder
   */
  async moveFile(fileId: string, folderId: string | null): Promise<VaultFile> {
    return post<VaultFile>(`/vault/files/${fileId}/move`, { folder_id: folderId });
  },

  /**
   * Update file metadata
   */
  async updateFile(fileId: string, updates: { name?: string; metadata?: Record<string, unknown> }): Promise<VaultFile> {
    return post<VaultFile>(`/vault/files/${fileId}`, updates);
  },

  // =========================================================================
  // FOLDERS
  // =========================================================================

  /**
   * List folders
   */
  async listFolders(parentId?: string): Promise<FolderListResponse> {
    return get<FolderListResponse>('/vault/folders', { parent_id: parentId });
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
    return get<ReviewListResponse>('/vault/reviews', { page, page_size: pageSize });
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
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    return `${baseUrl}/v1/vault/review/${reviewId}/stream`;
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
