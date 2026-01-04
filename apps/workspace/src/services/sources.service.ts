/**
 * Sources Service
 * 
 * Handles external materials and references (URLs, web pages, documents)
 * Implements the Cyrenza API contract for sources endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface SourceAPI {
  source_id: string;
  name: string;
  source_type: 'url' | 'file' | 'reference';
  url?: string;
  status: 'pending' | 'indexed' | 'error';
  last_sync?: string;
  document_count: number;
  enabled: boolean;
}

interface SourcesResponse {
  sources: SourceAPI[];
  total: number;
}

interface CreateSourceRequest {
  name: string;
  source_type: 'url' | 'file' | 'reference';
  config: {
    url?: string;
    file_id?: string;
  };
  enabled: boolean;
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface Source {
  id: string;
  name: string;
  sourceType: 'url' | 'file' | 'reference';
  url?: string;
  status: 'pending' | 'indexed' | 'error';
  lastSync?: string;
  documentCount: number;
  enabled: boolean;
}

// ============================================================================
// Mappers
// ============================================================================

const mapSourceFromAPI = (source: SourceAPI): Source => ({
  id: source.source_id,
  name: source.name,
  sourceType: source.source_type,
  url: source.url,
  status: source.status,
  lastSync: source.last_sync,
  documentCount: source.document_count,
  enabled: source.enabled
});

// ============================================================================
// Service
// ============================================================================

export const sourcesService = {
  /**
   * List all sources
   * GET /sources
   */
  async listSources(sourceType?: 'url' | 'file' | 'reference'): Promise<{
    sources: Source[];
    total: number;
  }> {
    const response = await apiClient.get<SourcesResponse>('/sources', {
      params: sourceType ? { source_type: sourceType } : undefined
    });
    return {
      sources: response.sources.map(mapSourceFromAPI),
      total: response.total
    };
  },

  /**
   * Get a specific source
   * GET /sources/{source_id}
   */
  async getSource(sourceId: string): Promise<Source> {
    const response = await apiClient.get<SourceAPI>(`/sources/${sourceId}`);
    return mapSourceFromAPI(response);
  },

  /**
   * Add a new source
   * POST /sources
   */
  async addSource(source: {
    name: string;
    sourceType: 'url' | 'file' | 'reference';
    url?: string;
    fileId?: string;
    enabled?: boolean;
  }): Promise<Source> {
    const payload: CreateSourceRequest = {
      name: source.name,
      source_type: source.sourceType,
      config: {
        url: source.url,
        file_id: source.fileId
      },
      enabled: source.enabled ?? true
    };
    const response = await apiClient.post<SourceAPI>('/sources', payload);
    return mapSourceFromAPI(response);
  },

  /**
   * Delete a source
   * DELETE /sources/{source_id}
   */
  async deleteSource(sourceId: string): Promise<void> {
    return apiClient.delete(`/sources/${sourceId}`);
  },

  /**
   * Sync a source (re-index)
   * POST /sources/{source_id}/sync
   */
  async syncSource(sourceId: string): Promise<Source> {
    const response = await apiClient.post<SourceAPI>(`/sources/${sourceId}/sync`);
    return mapSourceFromAPI(response);
  }
};
