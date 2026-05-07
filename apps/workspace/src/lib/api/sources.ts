/**
 * Cyrenza Sources API
 *
 * Data source management endpoints.
 * Backend: /v1/sources/*
 *
 * [v4] All endpoints stubbed — not available in v4 backend.
 */

import type {
  Source,
  SourceListResponse,
  SourceCreateRequest,
} from './types';

export const sourcesApi = {
  async list(
    _type?: string,
    _status?: string,
    _page = 1,
    _pageSize = 20
  ): Promise<SourceListResponse> {
    console.warn('[v4] sources.list not available');
    return { items: [] as Source[], total: 0, page: 1, page_size: 20, has_more: false };
  },

  async get(_sourceId: string): Promise<Source> {
    console.warn('[v4] sources.get not available');
    throw new Error('[v4] get endpoint removed');
  },

  async create(_request: SourceCreateRequest): Promise<Source> {
    console.warn('[v4] sources.create not available');
    throw new Error('[v4] create endpoint removed');
  },

  async update(_sourceId: string, _updates: Partial<SourceCreateRequest>): Promise<Source> {
    console.warn('[v4] sources.update not available');
    throw new Error('[v4] update endpoint removed');
  },

  async delete(_sourceId: string): Promise<void> {
    console.warn('[v4] sources.delete not available');
    throw new Error('[v4] delete endpoint removed');
  },

  async sync(_sourceId: string): Promise<{ status: string; message: string }> {
    console.warn('[v4] sources.sync not available');
    throw new Error('[v4] sync endpoint removed');
  },

  async test(_sourceId: string): Promise<{ success: boolean; message: string }> {
    console.warn('[v4] sources.test not available');
    throw new Error('[v4] test endpoint removed');
  },

  async copy(_sourceId: string, _targetWorkspaceId: string): Promise<{ new_source_id: string; target_workspace_id: string }> {
    console.warn('[v4] sources.copy not available');
    throw new Error('[v4] copy endpoint removed');
  },

  async listConnectors(): Promise<{ connectors: Array<{ type: string; name: string; description: string }> }> {
    console.warn('[v4] sources.listConnectors not available');
    return { connectors: [] };
  },

  async listConnections(): Promise<{ connections: Array<{ id: string; type: string; status: string }> }> {
    console.warn('[v4] sources.listConnections not available');
    return { connections: [] };
  },

  async initOAuth(_connectorType: string, _redirectUri?: string, _scopes?: string[]): Promise<{ authorization_url: string; state: string }> {
    console.warn('[v4] sources.initOAuth not available');
    throw new Error('[v4] initOAuth endpoint removed');
  },

  async getSchema(_sourceId: string): Promise<{ tables?: string[]; fields?: Record<string, string[]> }> {
    console.warn('[v4] sources.getSchema not available');
    throw new Error('[v4] getSchema endpoint removed');
  },
};
