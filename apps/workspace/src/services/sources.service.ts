/**
 * Sources Service
 * 
 * Handles raw input data & references (part of Records)
 */

import { apiClient } from './api-client';

interface Source {
  id: string;
  title: string;
  organization: string;
  url: string;
  type: string;
  dateAdded: string;
  isVerified: boolean;
  usage: {
    aiEmployee: string;
    task: string;
    extractedData: string;
    citations: number;
  };
}

export const sourcesService = {
  /**
   * List all sources
   */
  async listSources(): Promise<Source[]> {
    return apiClient.get('/records/sources');
  },

  /**
   * Get a specific source
   */
  async getSource(sourceId: string): Promise<Source> {
    return apiClient.get(`/records/sources/${sourceId}`);
  },

  /**
   * Add a new source
   */
  async addSource(source: Omit<Source, 'id' | 'dateAdded' | 'isVerified'>): Promise<Source> {
    return apiClient.post('/records/sources', source);
  },

  /**
   * Verify a source
   */
  async verifySource(sourceId: string): Promise<Source> {
    return apiClient.put(`/records/sources/${sourceId}/verify`);
  },

  /**
   * Delete a source
   */
  async deleteSource(sourceId: string): Promise<void> {
    return apiClient.delete(`/records/sources/${sourceId}`);
  }
};
