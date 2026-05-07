/**
 * Cyrenza Connections API
 *
 * Third-party integration/connection management endpoints.
 * Backend: /v1/connections/*
 *
 * [v4] All endpoints stubbed — not available in v4 backend.
 */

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
  async list(): Promise<{ items: Integration[] }> {
    console.warn('[v4] connections.list not available');
    return { items: [] };
  },

  async listAvailable(): Promise<{ items: Integration[] }> {
    console.warn('[v4] connections.listAvailable not available');
    return { items: [] };
  },

  async create(_data: {
    type: string;
    name?: string;
    config?: Record<string, unknown>;
  }): Promise<Integration> {
    console.warn('[v4] connections.create not available');
    throw new Error('[v4] create endpoint removed');
  },

  async get(_connectionId: string): Promise<Integration> {
    console.warn('[v4] connections.get not available');
    throw new Error('[v4] get endpoint removed');
  },

  async update(
    _connectionId: string,
    _updates: {
      name?: string;
      config?: Record<string, unknown>;
      scopes?: string[];
      sync_frequency?: string;
    }
  ): Promise<Integration> {
    console.warn('[v4] connections.update not available');
    throw new Error('[v4] update endpoint removed');
  },

  async delete(_connectionId: string): Promise<void> {
    console.warn('[v4] connections.delete not available');
    throw new Error('[v4] delete endpoint removed');
  },

  async startOAuth(
    _connectionId: string,
    _options?: { redirect_uri?: string; scopes?: string[] }
  ): Promise<{ auth_url: string; state: string }> {
    console.warn('[v4] connections.startOAuth not available');
    throw new Error('[v4] startOAuth endpoint removed');
  },

  async handleOAuthCallback(
    _connectionId: string,
    _code: string,
    _state: string
  ): Promise<Integration> {
    console.warn('[v4] connections.handleOAuthCallback not available');
    throw new Error('[v4] handleOAuthCallback endpoint removed');
  },

  async sync(_connectionId: string): Promise<{ status: string; message: string }> {
    console.warn('[v4] connections.sync not available');
    throw new Error('[v4] sync endpoint removed');
  },

  async getSyncStatus(_connectionId: string): Promise<SyncStatusResponse> {
    console.warn('[v4] connections.getSyncStatus not available');
    throw new Error('[v4] getSyncStatus endpoint removed');
  },

  // ==========================================================================
  // CONVENIENCE / BACKWARD COMPATIBILITY
  // ==========================================================================

  async listConnected(): Promise<{ items: Integration[] }> {
    console.warn('[v4] connections.listConnected not available');
    return { items: [] };
  },

  async listProviders(): Promise<{ providers: Integration[] }> {
    console.warn('[v4] connections.listProviders not available');
    return { providers: [] };
  },

  /** @deprecated Use create() then startOAuth() instead */
  async connect(
    _integrationType: string,
    _options?: { redirect_uri?: string; scopes?: string[] }
  ): Promise<{ auth_url: string; state: string }> {
    console.warn('[v4] connections.connect not available');
    throw new Error('[v4] connect endpoint removed');
  },

  /** @deprecated Use delete() instead */
  async disconnect(_connectionId: string): Promise<void> {
    console.warn('[v4] connections.disconnect not available');
    throw new Error('[v4] disconnect endpoint removed');
  },

  /** @deprecated Use startOAuth() instead. */
  async getAuthUrl(
    _provider: string,
    _redirectUri?: string
  ): Promise<{ auth_url: string; state: string }> {
    console.warn('[v4] connections.getAuthUrl not available');
    throw new Error('[v4] getAuthUrl endpoint removed');
  },

  /** @deprecated Use handleOAuthCallback() instead. */
  async completeAuth(
    _provider: string,
    _code: string,
    _state: string
  ): Promise<Integration> {
    console.warn('[v4] connections.completeAuth not available');
    throw new Error('[v4] completeAuth endpoint removed');
  },

  /** @deprecated Use update() instead. */
  async updateSettings(
    _connectionId: string,
    _settings: { scopes?: string[]; sync_frequency?: string }
  ): Promise<void> {
    console.warn('[v4] connections.updateSettings not available');
    throw new Error('[v4] updateSettings endpoint removed');
  },

  async test(_connectionId: string): Promise<{ success: boolean; message: string }> {
    console.warn('[v4] connections.test not available');
    throw new Error('[v4] test endpoint removed');
  },
};
