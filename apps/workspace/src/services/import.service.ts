/**
 * Import Service
 * 
 * Handles file import workflow
 */

import { apiClient } from './api-client';

export const importService = {
  /**
   * Get all import data (recent imports, connected sources)
   */
  async getImportData() {
    return apiClient.get('/import');
  },

  /**
   * Upload files for import
   */
  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.upload('/import/upload', formData);
  },

  /**
   * Delete an import
   */
  async deleteImport(importId: string) {
    return apiClient.delete(`/import/${importId}`);
  },

  /**
   * Import from URL
   */
  async importFromUrl(url: string) {
    return apiClient.post('/import/url', { url });
  },

  /**
   * Connect an external source (Google Drive, Dropbox, etc)
   */
  async connectSource(sourceType: string) {
    return apiClient.post('/import/sources/connect', { sourceType });
  },

  /**
   * Disconnect an external source
   */
  async disconnectSource(sourceId: string) {
    return apiClient.post(`/import/sources/${sourceId}/disconnect`);
  },

  /**
   * Import from a connected source
   */
  async importFromSource(sourceId: string) {
    return apiClient.post(`/import/sources/${sourceId}/import`);
  },

  /**
   * Retry a failed import
   */
  async retryImport(importId: string) {
    return apiClient.post(`/import/${importId}/retry`);
  },

  /**
   * Validate import mapping
   */
  async validateImport(fileId: string, mapping: Record<string, string>) {
    return apiClient.post('/import/validate', { fileId, mapping });
  },

  /**
   * Execute the import
   */
  async runImport(fileId: string, mapping: Record<string, string>, targetFolderId: string) {
    return apiClient.post('/import/run', { fileId, mapping, targetFolderId });
  }
};
