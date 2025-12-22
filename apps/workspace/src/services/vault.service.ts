/**
 * Vault Service
 * 
 * Handles file storage in the Vault (part of Records)
 */

import { apiClient } from './api-client';

interface VaultFolder {
  id: string;
  name: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

interface VaultFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  url?: string;
  folderId: string;
}

export const vaultService = {
  /**
   * List all folders in the vault
   */
  async listFolders(): Promise<VaultFolder[]> {
    return apiClient.get('/records/vault/folders');
  },

  /**
   * Create a new folder
   */
  async createFolder(name: string): Promise<VaultFolder> {
    return apiClient.post('/records/vault/folders', { name });
  },

  /**
   * Delete a folder
   */
  async deleteFolder(folderId: string): Promise<void> {
    return apiClient.delete(`/records/vault/folders/${folderId}`);
  },

  /**
   * Rename a folder
   */
  async renameFolder(folderId: string, name: string): Promise<VaultFolder> {
    return apiClient.put(`/records/vault/folders/${folderId}`, { name });
  },

  /**
   * List files in a folder
   */
  async listFiles(folderId: string): Promise<VaultFile[]> {
    return apiClient.get(`/records/vault/folders/${folderId}/files`);
  },

  /**
   * Upload a file to a folder
   */
  async uploadFile(folderId: string, file: File): Promise<VaultFile> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderId', folderId);
    return apiClient.upload('/records/vault/files', formData);
  },

  /**
   * Upload multiple files to a folder
   */
  async uploadFiles(folderId: string, files: File[]): Promise<VaultFile[]> {
    const formData = new FormData();
    formData.append('folderId', folderId);
    files.forEach(file => formData.append('files', file));
    return apiClient.upload('/records/vault/files/batch', formData);
  },

  /**
   * Delete a file
   */
  async deleteFile(fileId: string): Promise<void> {
    return apiClient.delete(`/records/vault/files/${fileId}`);
  },

  /**
   * Download a file
   */
  async downloadFile(fileId: string): Promise<Blob> {
    const response = await fetch(`/api/records/vault/files/${fileId}/download`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('cyrenza_token')}`
      }
    });
    return response.blob();
  }
};
