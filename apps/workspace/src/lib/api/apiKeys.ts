/**
 * Cyrenza API Keys API (v4)
 *
 *   POST   /v1/api-keys       → { key_id, key, key_prefix }  (key shown ONCE)
 *   DELETE  /v1/api-keys/{id}  → 204
 */

import { post, del } from './client';

// =============================================================================
// TYPES
// =============================================================================

export interface ApiKeyCreateRequest {
  name: string;
  scopes?: string[];
}

export interface ApiKeyCreateResponse {
  key_id: string;
  /** Full key — shown only once at creation time */
  key: string;
  key_prefix: string;
  name: string;
  created_at?: string;
}

// =============================================================================
// API
// =============================================================================

export const apiKeysApi = {
  /**
   * Create a new API key.
   * POST /api-keys  body: { name, scopes? }
   */
  async create(nameOrRequest: string | ApiKeyCreateRequest): Promise<ApiKeyCreateResponse> {
    const body = typeof nameOrRequest === 'string'
      ? { name: nameOrRequest }
      : nameOrRequest;
    return post<ApiKeyCreateResponse>('/api-keys', body);
  },

  /**
   * Delete an API key.
   * DELETE /api-keys/{key_id}
   */
  async delete(keyId: string): Promise<void> {
    return del(`/api-keys/${keyId}`);
  },
};
