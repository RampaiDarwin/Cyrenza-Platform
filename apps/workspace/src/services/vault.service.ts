/**
 * Vault Service
 * 
 * Handles file storage in the Vault
 * Implements the Cyrenza API contract for vault endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface VaultFileAPI {
  file_id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  upload_status: 'pending' | 'processing' | 'ready' | 'error';
  folder_id?: string;
  chunk_count?: number;
  created_at: string;
  created_by: string;
  metadata: object;
}

interface VaultFolderAPI {
  folder_id: string;
  name: string;
  parent_id?: string;
  created_at: string;
  updated_at: string;
}

interface VaultFilesResponse {
  files: VaultFileAPI[];
  total: number;
  page: number;
  page_size: number;
}

interface VaultFoldersResponse {
  folders: VaultFolderAPI[];
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface VaultFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadStatus: 'pending' | 'processing' | 'ready' | 'error';
  folderId?: string;
  chunkCount?: number;
  uploadedAt: string;
  createdBy: string;
  metadata: object;
}

export interface VaultFolder {
  id: string;
  name: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// Mappers
// ============================================================================

const mapFileFromAPI = (file: VaultFileAPI): VaultFile => ({
  id: file.file_id,
  name: file.filename,
  type: file.mime_type,
  size: file.size_bytes,
  uploadStatus: file.upload_status,
  folderId: file.folder_id,
  chunkCount: file.chunk_count,
  uploadedAt: file.created_at,
  createdBy: file.created_by,
  metadata: file.metadata
});

const mapFolderFromAPI = (folder: VaultFolderAPI): VaultFolder => ({
  id: folder.folder_id,
  name: folder.name,
  parentId: folder.parent_id,
  createdAt: folder.created_at,
  updatedAt: folder.updated_at
});

// ============================================================================
// Service
// ============================================================================

export const vaultService = {
  /**
   * List all folders in the vault
   * GET /vault/folders
   */
  async listFolders(): Promise<VaultFolder[]> {
    const response = await apiClient.get<VaultFoldersResponse>('/vault/folders');
    return response.folders.map(mapFolderFromAPI);
  },

  /**
   * Create a new folder
   * POST /vault/folders
   */
  async createFolder(name: string, parentId?: string): Promise<VaultFolder> {
    const response = await apiClient.post<VaultFolderAPI>('/vault/folders', { 
      name, 
      parent_id: parentId 
    });
    return mapFolderFromAPI(response);
  },

  /**
   * Delete a folder
   * DELETE /vault/folders/{folder_id}
   */
  async deleteFolder(folderId: string): Promise<void> {
    return apiClient.delete(`/vault/folders/${folderId}`);
  },

  /**
   * Rename a folder (update)
   * PUT /vault/folders/{folder_id}
   */
  async renameFolder(folderId: string, name: string): Promise<VaultFolder> {
    const response = await apiClient.put<VaultFolderAPI>(`/vault/folders/${folderId}`, { name });
    return mapFolderFromAPI(response);
  },

  /**
   * List files in the vault
   * GET /vault/files
   */
  async listFiles(folderId?: string, page = 1, pageSize = 20): Promise<{
    files: VaultFile[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const response = await apiClient.get<VaultFilesResponse>('/vault/files', {
      params: {
        folder_id: folderId || '',
        page,
        page_size: pageSize
      }
    });
    return {
      files: response.files.map(mapFileFromAPI),
      total: response.total,
      page: response.page,
      pageSize: response.page_size
    };
  },

  /**
   * Get a specific file
   * GET /vault/files/{file_id}
   */
  async getFile(fileId: string): Promise<VaultFile> {
    const response = await apiClient.get<VaultFileAPI>(`/vault/files/${fileId}`);
    return mapFileFromAPI(response);
  },

  /**
   * Upload a file
   * POST /vault/files (multipart/form-data)
   */
  async uploadFile(file: File, folderId?: string, metadata?: object): Promise<VaultFile> {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId) {
      formData.append('folder_id', folderId);
    }
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }
    const response = await apiClient.upload<VaultFileAPI>('/vault/files', formData);
    return mapFileFromAPI(response);
  },

  /**
   * Upload multiple files
   */
  async uploadFiles(files: File[], folderId?: string): Promise<VaultFile[]> {
    const uploads = files.map(file => this.uploadFile(file, folderId));
    return Promise.all(uploads);
  },

  /**
   * Delete a file
   * DELETE /vault/files/{file_id}
   */
  async deleteFile(fileId: string): Promise<void> {
    return apiClient.delete(`/vault/files/${fileId}`);
  },

  /**
   * Download a file
   * GET /vault/files/{file_id}/download
   */
  async downloadFile(fileId: string): Promise<Blob> {
    const token = localStorage.getItem('cyrenza_token');
    const tenantId = localStorage.getItem('currentTenantId');
    const workspaceId = localStorage.getItem('currentWorkspaceId');
    
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (tenantId) headers['X-Tenant-ID'] = tenantId;
    if (workspaceId) headers['X-Workspace-ID'] = workspaceId;

    const { API_BASE_URL } = await import('@/config/api-config');
    const response = await fetch(`${API_BASE_URL}/vault/files/${fileId}/download`, { headers });
    
    if (!response.ok) {
      throw new Error('Download failed');
    }
    
    return response.blob();
  }
};
