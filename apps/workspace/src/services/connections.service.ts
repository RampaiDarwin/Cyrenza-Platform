/**
 * Connections Service
 * 
 * Handles external system integrations (Google Drive, Slack, Notion, etc.)
 * Implements the Cyrenza API contract for connections endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

type IntegrationType =
  | 'google_drive'
  | 'slack'
  | 'notion'
  | 'github'
  | 'sharepoint'
  | 'dropbox'
  | 'confluence'
  | 'jira'
  | 'salesforce'
  | 'hubspot'
  | 'custom_api'
  | 'webhook';

type AuthType = 'oauth2' | 'api_key' | 'basic' | 'bearer';
type ConnectionStatus = 'active' | 'inactive' | 'error' | 'pending_auth';

interface ConnectionAPI {
  connection_id: string;
  tenant_id: string;
  name: string;
  integration_type: IntegrationType;
  auth_type: AuthType;
  base_url?: string;
  status: ConnectionStatus;
  timeout_seconds: number;
  created_at: string;
  last_connected?: string;
  metadata: object;
}

interface ConnectionHealthAPI {
  status: 'healthy' | 'degraded' | 'unhealthy';
  last_check: string;
  error_count: number;
  success_rate: number;
}

interface TestConnectionResponse {
  success: boolean;
  message: string;
  latency_ms: number;
}

interface CreateConnectionRequest {
  name: string;
  integration_type: IntegrationType;
  auth_type: AuthType;
  base_url?: string;
  credentials?: object;
  headers?: object;
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface Connection {
  id: string;
  tenantId: string;
  name: string;
  integrationType: IntegrationType;
  authType: AuthType;
  baseUrl?: string;
  status: ConnectionStatus;
  timeoutSeconds: number;
  createdAt: string;
  lastConnected?: string;
  metadata: object;
}

export interface ConnectionHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastCheck: string;
  errorCount: number;
  successRate: number;
}

// ============================================================================
// Mappers
// ============================================================================

const mapConnectionFromAPI = (conn: ConnectionAPI): Connection => ({
  id: conn.connection_id,
  tenantId: conn.tenant_id,
  name: conn.name,
  integrationType: conn.integration_type,
  authType: conn.auth_type,
  baseUrl: conn.base_url,
  status: conn.status,
  timeoutSeconds: conn.timeout_seconds,
  createdAt: conn.created_at,
  lastConnected: conn.last_connected,
  metadata: conn.metadata
});

const mapHealthFromAPI = (health: ConnectionHealthAPI): ConnectionHealth => ({
  status: health.status,
  lastCheck: health.last_check,
  errorCount: health.error_count,
  successRate: health.success_rate
});

// ============================================================================
// Service
// ============================================================================

export const connectionsService = {
  /**
   * List all connections
   * GET /integrations/connections
   */
  async listConnections(integrationType?: IntegrationType): Promise<Connection[]> {
    const response = await apiClient.get<ConnectionAPI[]>('/integrations/connections', {
      params: integrationType ? { integration_type: integrationType } : undefined
    });
    return response.map(mapConnectionFromAPI);
  },

  /**
   * Get connection details
   * GET /integrations/connections/{connection_id}
   */
  async getConnection(connectionId: string): Promise<Connection> {
    const response = await apiClient.get<ConnectionAPI>(`/integrations/connections/${connectionId}`);
    return mapConnectionFromAPI(response);
  },

  /**
   * Create a new connection
   * POST /integrations/connections
   */
  async createConnection(connection: {
    name: string;
    integrationType: IntegrationType;
    authType: AuthType;
    baseUrl?: string;
    credentials?: object;
    headers?: object;
  }): Promise<Connection> {
    const payload: CreateConnectionRequest = {
      name: connection.name,
      integration_type: connection.integrationType,
      auth_type: connection.authType,
      base_url: connection.baseUrl,
      credentials: connection.credentials,
      headers: connection.headers
    };
    const response = await apiClient.post<ConnectionAPI>('/integrations/connections', payload);
    return mapConnectionFromAPI(response);
  },

  /**
   * Delete a connection
   * DELETE /integrations/connections/{connection_id}
   */
  async deleteConnection(connectionId: string): Promise<void> {
    return apiClient.delete(`/integrations/connections/${connectionId}`);
  },

  /**
   * Test a connection
   * POST /integrations/connections/{connection_id}/test
   */
  async testConnection(connectionId: string): Promise<{
    success: boolean;
    message: string;
    latencyMs: number;
  }> {
    const response = await apiClient.post<TestConnectionResponse>(
      `/integrations/connections/${connectionId}/test`
    );
    return {
      success: response.success,
      message: response.message,
      latencyMs: response.latency_ms
    };
  },

  /**
   * Get connection health
   * GET /integrations/connections/{connection_id}/health
   */
  async getConnectionHealth(connectionId: string): Promise<ConnectionHealth> {
    const response = await apiClient.get<ConnectionHealthAPI>(
      `/integrations/connections/${connectionId}/health`
    );
    return mapHealthFromAPI(response);
  },

  /**
   * Initiate OAuth flow for a connection (redirects to provider)
   */
  async initiateOAuth(integrationType: IntegrationType): Promise<{ redirectUrl: string }> {
    return apiClient.get(`/auth/oauth/${integrationType}/authorize`);
  }
};
