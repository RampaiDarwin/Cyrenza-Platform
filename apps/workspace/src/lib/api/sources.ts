/**
 * Cyrenza Sources API
 * 
 * Data source management endpoints.
 * Backend: /v1/sources/*
 * 
 * Endpoints:
 *   GET,POST  /v1/sources                    - List/create sources
 *   GET       /v1/sources/connections         - List source connections
 *   GET       /v1/sources/connectors          - List available connectors
 *   GET       /v1/sources/oauth/callback      - OAuth callback
 *   POST      /v1/sources/oauth/init          - Start OAuth flow
 *   GET,PUT,DELETE /v1/sources/{source_id}    - CRUD on individual source
 *   POST      /v1/sources/{source_id}/copy    - Copy source to workspace
 *   POST      /v1/sources/{source_id}/sync    - Sync source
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
   * Backend returns { sources, total }, frontend expects { items, has_more }
   */
  async list(
    type?: string,
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<SourceListResponse> {
    const raw = await get<Record<string, unknown>>('/sources', {
      type,
      status,
      page,
      page_size: pageSize,
    });
    const items = (raw.sources ?? raw.items ?? []) as Source[];
    const total = (raw.total as number) ?? items.length;
    const p = (raw.page as number) ?? page;
    const ps = (raw.page_size as number) ?? pageSize;
    return { items, total, page: p, page_size: ps, has_more: p * ps < total };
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
   * Copy source to another workspace
   * Backend: POST /v1/sources/{source_id}/copy
   * Body: { target_workspace_id: string (required) }
   */
  async copy(sourceId: string, targetWorkspaceId: string): Promise<{ new_source_id: string; target_workspace_id: string }> {
    return post(`/sources/${sourceId}/copy`, { target_workspace_id: targetWorkspaceId });
  },

  /**
   * List available connectors
   * Backend: GET /v1/sources/connectors
   */
  async listConnectors(): Promise<{ connectors: Array<{ type: string; name: string; description: string }> }> {
    return get('/sources/connectors');
  },

  /**
   * List source connections
   * Backend: GET /v1/sources/connections
   */
  async listConnections(): Promise<{ connections: Array<{ id: string; type: string; status: string }> }> {
    return get('/sources/connections');
  },

  /**
   * Initialize OAuth for a source connector
   * Backend: POST /v1/sources/oauth/init
   * Body: { connector_type: string (required), redirect_uri?: string, scopes?: string[] }
   */
  async initOAuth(connectorType: string, redirectUri?: string, scopes?: string[]): Promise<{ authorization_url: string; state: string }> {
    return post('/sources/oauth/init', {
      connector_type: connectorType,
      redirect_uri: redirectUri,
      scopes,
    });
  },

  /**
   * Get source schema/structure
   */
  async getSchema(sourceId: string): Promise<{ tables?: string[]; fields?: Record<string, string[]> }> {
    return get(`/sources/${sourceId}/schema`);
  },
};
