/**
 * Encyclopedia Service
 * 
 * Handles curated knowledge reference (part of Records)
 */

import { apiClient } from './api-client';

interface EncyclopediaEntry {
  id: string;
  title: string;
  category: 'glossary' | 'compliance' | 'regulations' | 'how-to' | 'best-practices' | 'domain-knowledge';
  content: string;
  summary: string;
  lastUpdated: string;
  updatedBy: string;
  tags: string[];
  relatedPages: string[];
}

export const encyclopediaService = {
  /**
   * List all entries
   */
  async listEntries(filters?: { category?: string; search?: string }): Promise<EncyclopediaEntry[]> {
    return apiClient.get('/records/encyclopedia', { params: filters as Record<string, string> });
  },

  /**
   * Get a specific entry
   */
  async getEntry(entryId: string): Promise<EncyclopediaEntry> {
    return apiClient.get(`/records/encyclopedia/${entryId}`);
  },

  /**
   * Create a new entry
   */
  async createEntry(entry: Omit<EncyclopediaEntry, 'id' | 'lastUpdated'>): Promise<EncyclopediaEntry> {
    return apiClient.post('/records/encyclopedia', entry);
  },

  /**
   * Update an entry
   */
  async updateEntry(entryId: string, updates: Partial<EncyclopediaEntry>): Promise<EncyclopediaEntry> {
    return apiClient.put(`/records/encyclopedia/${entryId}`, updates);
  },

  /**
   * Delete an entry
   */
  async deleteEntry(entryId: string): Promise<void> {
    return apiClient.delete(`/records/encyclopedia/${entryId}`);
  }
};
