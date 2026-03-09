/**
 * Cyrenza Connections API
 * 
 * Third-party integration/connection management endpoints.
 * Backend: /v1/connections/*
 */

import { get, post, patch, del } from './client';

// =============================================================================
// TYPES
// =============================================================================

export interface Integration {
  id: string;
  type: string;
  name: string;
  description?: string;
  icon_url?: string;
  category: string;
  status: 'available' | 'connected' | 'error' | 'disconnected';
  connected_at?: string;
  last_sync_at?: string;
  metadata?: Record<string, unknown>;
  // Backward compatibility fields for store
  provider?: string;
  created_at?: string;
  account_email?: string;
  last_synced?: string;
  scopes?: string[];
}

export interface IntegrationTool {
  id: string;
  name: string;
  description: string;
  parameters: Array<{
    name: string;
    type: string;
    required: boolean;
    description?: string;
  }>;
}

export interface IntegrationStatus {
  connected: boolean;
  last_sync_at?: string;
  error?: string;
  quota?: {
    used: number;
    limit: number;
  };
}

export interface SyncStatusResponse {
  connection_id: string;
  status: 'idle' | 'syncing' | 'completed' | 'failed';
  last_sync_at?: string;
  next_sync_at?: string;
  items_synced?: number;
  error?: string;
}

// =============================================================================
// API
// =============================================================================

export const connectionsApi = {
  /**
   * List user's connections
   * Backend: GET /v1/connections
   */
  async list(): Promise<{ items: Integration[] }> {
    const raw = await get<Record<string, unknown>>('/connections');
    return { items: (raw.connections ?? raw.items ?? []) as Integration[] };
  },

  /**
   * List available integrations
   * Backend: GET /v1/connections/available
   */
  async listAvailable(): Promise<{ items: Integration[] }> {
    const raw = await get<Record<string, unknown>>('/connections/available');
    return { items: (raw.available ?? raw.connections ?? raw.items ?? []) as Integration[] };
  },

  /**
   * Create a new connection
   * Backend: POST /v1/connections
   */
  async create(data: {
    type: string;
    name?: string;
    config?: Record<string, unknown>;
  }): Promise<Integration> {
    return post<Integration>('/connections', data);
  },

  /**
   * Get connection details
   * Backend: GET /v1/connections/{connection_id}
   */
  async get(connectionId: string): Promise<Integration> {
    return get<Integration>(`/connections/${connectionId}`);
  },

  /**
   * Update connection
   * Backend: PATCH /v1/connections/{connection_id}
   */
  async update(
    connectionId: string,
    updates: {
      name?: string;
      config?: Record<string, unknown>;
      scopes?: string[];
      sync_frequency?: string;
    }
  ): Promise<Integration> {
    return patch<Integration>(`/connections/${connectionId}`, updates);
  },

  /**
   * Delete connection
   * Backend: DELETE /v1/connections/{connection_id}
   */
  async delete(connectionId: string): Promise<void> {
    return del(`/connections/${connectionId}`);
  },

  /**
   * Start OAuth flow for a connection
   * Backend: POST /v1/connections/{connection_id}/oauth/start
   */
  async startOAuth(
    connectionId: string,
    options?: { redirect_uri?: string; scopes?: string[] }
  ): Promise<{ auth_url: string; state: string }> {
    return post(`/connections/${connectionId}/oauth/start`, options || {});
  },

  /**
   * Handle OAuth callback
   * NOTE: Backend handles OAuth callbacks server-side via the /oauth/start flow.
   * The callback redirect goes to the backend directly. This method fetches
   * the updated connection status after callback completes.
   */
  async handleOAuthCallback(
    connectionId: string,
    code: string,
    state: string
  ): Promise<Integration> {
    // After OAuth callback, fetch the updated connection
    return this.get(connectionId);
  },

  /**
   * Trigger sync for a connection
   * Backend: POST /v1/connections/{connection_id}/sync
   */
  async sync(connectionId: string): Promise<{ status: string; message: string }> {
    return post(`/connections/${connectionId}/sync`, {});
  },

  /**
   * Get sync status
   * Backend: GET /v1/connections/{connection_id}/sync/status
   */
  async getSyncStatus(connectionId: string): Promise<SyncStatusResponse> {
    return get<SyncStatusResponse>(`/connections/${connectionId}/sync/status`);
  },

  // ==========================================================================
  // CONVENIENCE / BACKWARD COMPATIBILITY
  // ==========================================================================

  /**
   * List connected integrations (alias for list)
   */
  async listConnected(): Promise<{ items: Integration[] }> {
    return this.list();
  },

  /**
   * List available providers (alias for listAvailable)
   */
  async listProviders(): Promise<{ providers: Integration[] }> {
    const response = await this.listAvailable();
    return { providers: response.items };
  },

  /**
   * Connect to an integration (create + start OAuth)
   * @deprecated Use create() then startOAuth() instead
   */
  async connect(
    integrationType: string,
    options?: { redirect_uri?: string; scopes?: string[] }
  ): Promise<{ auth_url: string; state: string }> {
    const connection = await this.create({ type: integrationType });
    return this.startOAuth(connection.id, options);
  },

  /**
   * Disconnect integration (alias for delete)
   * @deprecated Use delete() instead
   */
  async disconnect(connectionId: string): Promise<void> {
    return this.delete(connectionId);
  },

  /**
   * @deprecated Use startOAuth() instead. Compatibility stub for getAuthUrl.
   */
  async getAuthUrl(
    provider: string,
    redirectUri?: string
  ): Promise<{ auth_url: string; state: string }> {
    return this.connect(provider, { redirect_uri: redirectUri });
  },

  /**
   * @deprecated Use handleOAuthCallback() instead.
   */
  async completeAuth(
    provider: string,
    code: string,
    state: string
  ): Promise<Integration> {
    return this.handleOAuthCallback(provider, code, state);
  },

  /**
   * Update connection settings
   * @deprecated Use update() instead.
   */
  async updateSettings(
    connectionId: string,
    settings: { scopes?: string[]; sync_frequency?: string }
  ): Promise<void> {
    await this.update(connectionId, settings);
  },

  /**
   * Test a connection (uses sync status)
   */
  async test(connectionId: string): Promise<{ success: boolean; message: string }> {
    const status = await this.getSyncStatus(connectionId);
    return {
      success: status.status !== 'failed',
      message: status.error || 'Connection active',
    };
  },
};
