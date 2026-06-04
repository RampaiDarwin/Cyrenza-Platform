/**
 * Cyrenza Connectors API
 *
 * Real client over the live backend connector surface
 * (cyrenza/routers/connectors.py). Connectors pull a firm's data
 * (email / drive / chat / domain tools) into the Vault + RAG corpus —
 * the moat's ongoing intake. The agent never sees connectors; it sees
 * the Vault files they produce.
 *
 * Backend: /v1/connectors/*
 *   GET    /connectors/available                 — static catalog (registry)
 *   GET    /connectors?workspace_id=             — configured for a workspace
 *   GET    /connectors/{type}/oauth/authorize    — start OAuth (returns URL as JSON)
 *   POST   /connectors/{type}/connect            — connect via API key
 *   POST   /connectors/{id}/sync                 — trigger a sync
 *   PATCH  /connectors/{id}                      — update schedule / active / name
 *   DELETE /connectors/{id}                      — disconnect (soft delete)
 *   GET    /connectors/{id}/logs                 — sync history
 *   GET    /connectors/{id}/resources            — resources from the source
 */

import { get, post, patch, del } from './client';

// =============================================================================
// BACKEND SHAPES (mirror cyrenza/routers/connectors.py exactly)
// =============================================================================

/** One entry from the static registry catalog (GET /connectors/available). */
export interface AvailableConnector {
  connector_type: string;
  display_name: string;
  auth_method: 'oauth2' | 'api_key';
  industries: string[];
  required_scopes: string[];
}

/** A configured connector row for a workspace (GET /connectors). */
export interface ConfiguredConnector {
  id: string;
  connector_type: string;
  display_name: string;
  workspace_id: string;
  is_active: boolean;
  sync_schedule: string | null;
  last_sync_at: string | null;
  last_sync_status: string | null;
  sync_count: number;
  created_at: string;
}

/** One sync-history row (GET /connectors/{id}/logs). */
export interface ConnectorSyncLog {
  id: string;
  status: string;
  started_at: string | null;
  completed_at: string | null;
  duration_ms: number | null;
  files_synced: number;
  files_failed: number;
  total_bytes: number;
  error: string | null;
}

/** A resource exposed by the external system (GET /connectors/{id}/resources). */
export interface ConnectorResource {
  resource_id: string;
  name: string;
  resource_type: string;
  description?: string;
}

export interface ConnectApiKeyBody {
  api_key: string;
  workspace_id: string;
  config?: Record<string, unknown>;
  sync_schedule?: string | null;
  display_name?: string;
}

export interface ConnectorPatchBody {
  sync_schedule?: string | null;
  config?: Record<string, unknown>;
  is_active?: boolean;
  display_name?: string;
}

// =============================================================================
// API
// =============================================================================

export const connectionsApi = {
  /** Static catalog of connector types, optionally filtered by industry. */
  async listAvailable(industry?: string): Promise<AvailableConnector[]> {
    const res = await get<{ connectors: AvailableConnector[] }>(
      '/connectors/available',
      industry ? { industry } : undefined,
    );
    return res.connectors ?? [];
  },

  /** Connectors already configured for a workspace. */
  async listConfigured(workspaceId: string): Promise<ConfiguredConnector[]> {
    const res = await get<{ connectors: ConfiguredConnector[] }>(
      '/connectors',
      { workspace_id: workspaceId },
    );
    return res.connectors ?? [];
  },

  /**
   * Start an OAuth2 flow. The backend endpoint sits behind bearer auth,
   * so we ask it for the provider authorization URL as JSON (response=json)
   * and open it from the client — a raw browser navigation to the endpoint
   * would not carry the localStorage bearer token.
   */
  async getOAuthAuthorizeUrl(
    connectorType: string,
    workspaceId: string,
  ): Promise<string> {
    const res = await get<{ authorize_url: string }>(
      `/connectors/${connectorType}/oauth/authorize`,
      { workspace_id: workspaceId, response: 'json' },
    );
    return res.authorize_url;
  },

  /** Connect a connector that authenticates via API key (e.g. QuickBooks). */
  async connectApiKey(
    connectorType: string,
    body: ConnectApiKeyBody,
  ): Promise<ConfiguredConnector> {
    return post<ConfiguredConnector>(`/connectors/${connectorType}/connect`, body);
  },

  /** Manually trigger a sync. */
  async sync(connectorId: string): Promise<{ sync_started: boolean; connector_id: string }> {
    return post<{ sync_started: boolean; connector_id: string }>(
      `/connectors/${connectorId}/sync`,
    );
  },

  /** Update schedule / active flag / display name. */
  async update(
    connectorId: string,
    body: ConnectorPatchBody,
  ): Promise<Partial<ConfiguredConnector>> {
    return patch<Partial<ConfiguredConnector>>(`/connectors/${connectorId}`, body);
  },

  /** Disconnect (soft delete — clears credentials, flips is_active off). */
  async disconnect(connectorId: string): Promise<void> {
    await del(`/connectors/${connectorId}`);
  },

  /** Sync history for a connector. */
  async listLogs(connectorId: string, limit = 20): Promise<ConnectorSyncLog[]> {
    const res = await get<{ logs: ConnectorSyncLog[] }>(
      `/connectors/${connectorId}/logs`,
      { limit },
    );
    return res.logs ?? [];
  },

  /** Resources exposed by the connected source. */
  async listResources(connectorId: string): Promise<ConnectorResource[]> {
    const res = await get<{ resources: ConnectorResource[] }>(
      `/connectors/${connectorId}/resources`,
    );
    return res.resources ?? [];
  },
};
