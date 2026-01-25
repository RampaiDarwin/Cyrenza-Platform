/**
 * Cyrenza Sources API
 * 
 * Data source management endpoints.
 */

import { get, post, put, del } from './client';
import type {
  Source,
  SourceListResponse,
  SourceCreateRequest,
} from './types';

export const sourcesApi = {
  /**
   * List all sources
   */
  async list(
    type?: string,
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<SourceListResponse> {
    return get<SourceListResponse>('/sources', {
      type,
      status,
      page,
      page_size: pageSize,
    });
  },

  /**
   * Get source by ID
   */
  async get(sourceId: string): Promise<Source> {
    return get<Source>(`/sources/${sourceId}`);
  },

  /**
   * Create a new source
   */
  async create(request: SourceCreateRequest): Promise<Source> {
    return post<Source>('/sources', request);
  },

  /**
   * Update source
   */
  async update(sourceId: string, updates: Partial<SourceCreateRequest>): Promise<Source> {
    return put<Source>(`/sources/${sourceId}`, updates);
  },

  /**
   * Delete source
   */
  async delete(sourceId: string): Promise<void> {
    return del(`/sources/${sourceId}`);
  },

  /**
   * Sync source data
   */
  async sync(sourceId: string): Promise<{ status: string; message: string }> {
    return post(`/sources/${sourceId}/sync`, {});
  },

  /**
   * Test source connection
   */
  async test(sourceId: string): Promise<{ success: boolean; message: string }> {
    return post(`/sources/${sourceId}/test`, {});
  },

  /**
   * Get source schema/structure
   */
  async getSchema(sourceId: string): Promise<{ tables?: string[]; fields?: Record<string, string[]> }> {
    return get(`/sources/${sourceId}/schema`);
  },
};
