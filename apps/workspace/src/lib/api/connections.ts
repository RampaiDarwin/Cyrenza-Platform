/**
 * Cyrenza Integrations API
 * 
 * Third-party integration management endpoints.
 * Backend: /v1/integrations/*
 */

import { get, post, del } from './client';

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

// =============================================================================
// API
// =============================================================================

export const connectionsApi = {
  /**
   * List available integrations
   * Backend: GET /v1/integrations/available
   */
  async listAvailable(): Promise<{ items: Integration[] }> {
    return get('/integrations/available');
  },

  /**
   * List connected integrations
   * Backend: GET /v1/integrations/connected
   */
  async listConnected(): Promise<{ items: Integration[] }> {
    return get('/integrations/connected');
  },

  /**
   * Get integration info
   * Backend: GET /v1/integrations/{integration_type}
   */
  async get(integrationType: string): Promise<Integration> {
    return get<Integration>(`/integrations/${integrationType}`);
  },

  /**
   * Initiate OAuth connection
   * Backend: POST /v1/integrations/connect
   */
  async connect(
    integrationType: string,
    options?: { redirect_uri?: string; scopes?: string[] }
  ): Promise<{ auth_url: string; state: string }> {
    return post('/integrations/connect', {
      integration_type: integrationType,
      ...options,
    });
  },

  /**
   * OAuth callback handler
   * Backend: POST /v1/integrations/callback/{integration_type}
   */
  async callback(
    integrationType: string,
    code: string,
    state: string
  ): Promise<Integration> {
    return post<Integration>(`/integrations/callback/${integrationType}`, {
      code,
      state,
    });
  },

  /**
   * Disconnect integration
   * Backend: DELETE /v1/integrations/disconnect?integration_type=xxx
   */
  async disconnect(integrationType: string): Promise<void> {
    return del(`/integrations/disconnect?integration_type=${encodeURIComponent(integrationType)}`);
  },

  /**
   * List integration tools
   * Backend: GET /v1/integrations/{integration_type}/tools
   */
  async listTools(integrationType: string): Promise<{ tools: IntegrationTool[] }> {
    return get(`/integrations/${integrationType}/tools`);
  },

  /**
   * Execute integration tool
   * Backend: POST /v1/integrations/{integration_type}/execute
   */
  async executeTool(
    integrationType: string,
    toolId: string,
    parameters?: Record<string, unknown>
  ): Promise<{ result: unknown; execution_id: string }> {
    return post(`/integrations/${integrationType}/execute`, {
      tool_id: toolId,
      parameters,
    });
  },

  /**
   * Get integration status
   * Backend: GET /v1/integrations/{integration_type}/status
   */
  async getStatus(integrationType: string): Promise<IntegrationStatus> {
    return get<IntegrationStatus>(`/integrations/${integrationType}/status`);
  },

  // ==========================================================================
  // CONVENIENCE METHODS (use backend endpoints)
  // ==========================================================================

  /**
   * List all connections (alias for listConnected)
   */
  async list(): Promise<{ items: Integration[] }> {
    return this.listConnected();
  },

  /**
   * List available providers (alias for listAvailable)
   */
  async listProviders(): Promise<{ providers: Integration[] }> {
    const response = await this.listAvailable();
    return { providers: response.items };
  },

  // ==========================================================================
  // BACKWARD COMPATIBILITY: Store expects old API methods
  // ==========================================================================

  /**
   * @deprecated Use connect() instead. Compatibility stub for getAuthUrl.
   */
  async getAuthUrl(
    provider: string,
    redirectUri?: string
  ): Promise<{ auth_url: string; state: string }> {
    return this.connect(provider, { redirect_uri: redirectUri });
  },

  /**
   * @deprecated Use callback() instead. Compatibility stub for completeAuth.
   */
  async completeAuth(
    provider: string,
    code: string,
    state: string
  ): Promise<Integration> {
    return this.callback(provider, code, state);
  },

  /**
   * @deprecated Backend doesn't support settings update. Stub.
   */
  async updateSettings(
    _connectionId: string,
    _settings: { scopes?: string[]; sync_frequency?: string }
  ): Promise<void> {
    console.warn('[ConnectionsAPI] updateSettings() not supported by backend');
    return Promise.resolve();
  },

  /**
   * @deprecated Backend doesn't have sync endpoint. Stub.
   */
  async sync(connectionId: string): Promise<{ status: string; message: string }> {
    console.warn('[ConnectionsAPI] sync() not supported - getting status instead');
    const integrationType = connectionId; // Assume connectionId is the integration type
    const status = await this.getStatus(integrationType);
    return {
      status: status.connected ? 'synced' : 'error',
      message: status.error || 'Sync not available',
    };
  },

  /**
   * @deprecated Backend doesn't have test endpoint. Uses status instead.
   */
  async test(connectionId: string): Promise<{ success: boolean; message: string }> {
    const integrationType = connectionId;
    const status = await this.getStatus(integrationType);
    return {
      success: status.connected,
      message: status.connected ? 'Connection active' : status.error || 'Not connected',
    };
  },
};
