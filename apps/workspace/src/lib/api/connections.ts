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
import type { ApiSchema } from './contract';

// =============================================================================
// BACKEND SHAPES (mirror cyrenza/routers/connectors.py exactly)
// =============================================================================

/** One entry from the static registry catalog (GET /connectors/available). */
export type AvailableConnector = ApiSchema<'ConnectorCatalogItemResponse'>;

/** A configured connector row for a workspace (GET /connectors). */
export type ConfiguredConnector = ApiSchema<'ConfiguredConnectorResponse'>;

/** One sync-history row (GET /connectors/{id}/logs). */
export type ConnectorSyncLog = ApiSchema<'ConnectorSyncLogResponse'>;

/** A resource exposed by the external system (GET /connectors/{id}/resources). */
export type ConnectorResource = ApiSchema<'ConnectorResourceResponse'>;

export type ConnectedSourceItem = ApiSchema<'ConnectorBrowseItemResponse'>;

export type ConnectedSourcePage = ApiSchema<'ConnectorBrowseResponse'>;

export type ConnectApiKeyBody = ApiSchema<'ConnectApiKeyRequest'>;

export type ConnectorPatchBody = ApiSchema<'ConnectorPatchRequest'>;

export type ConnectorVerification = ApiSchema<'ConnectorVerificationResponse'>;

// =============================================================================
// API
// =============================================================================

export const connectionsApi = {
  /** Static catalog of connector types, optionally filtered by industry. */
  async listAvailable(industry?: string): Promise<AvailableConnector[]> {
    const res = await get<ApiSchema<'ConnectorCatalogResponse'>>(
      '/connectors/available',
      industry ? { industry } : undefined,
    );
    return res.connectors ?? [];
  },

  /** Connectors already configured for a workspace. */
  async listConfigured(workspaceId: string): Promise<ConfiguredConnector[]> {
    const res = await get<ApiSchema<'ConfiguredConnectorListResponse'>>(
      '/connectors',
      { workspace_id: workspaceId },
    );
    return res.connectors ?? [];
  },

  /**
   * Start an OAuth2 flow through the authenticated BFF, then open the provider
   * authorization URL returned by the backend.
   */
  async getOAuthAuthorizeUrl(
    connectorType: string,
    workspaceId: string,
  ): Promise<string> {
    const res = await get<ApiSchema<'ConnectorOAuthAuthorizeResponse'>>(
      `/connectors/${connectorType}/oauth/authorize`,
      { workspace_id: workspaceId, response: 'json' },
    );
    return res.authorize_url;
  },

  /** Connect a connector that authenticates with an entitlement or API key. */
  async connectApiKey(
    connectorType: string,
    body: ConnectApiKeyBody,
  ): Promise<ConfiguredConnector> {
    return post<ConfiguredConnector>(`/connectors/${connectorType}/connect`, body);
  },

  /** Manually trigger a sync. */
  async sync(connectorId: string): Promise<ApiSchema<'ConnectorSyncResponse'>> {
    return post<ApiSchema<'ConnectorSyncResponse'>>(
      `/connectors/${connectorId}/sync`,
    );
  },

  /** Import an explicit provider selection into durable Vault processing. */
  async importItems(
    connectorId: string,
    resourceIds: string[],
  ): Promise<ApiSchema<'ConnectorSyncResponse'>> {
    return post<ApiSchema<'ConnectorSyncResponse'>>(
      `/connectors/${connectorId}/imports`,
      { resource_ids: resourceIds },
    );
  },

  /** Verify configuration and publish the connector's current proof boundary. */
  async verify(connectorId: string): Promise<ConnectorVerification> {
    return post<ConnectorVerification>(`/connectors/${connectorId}/verify`);
  },

  /** Update schedule / active flag / display name. */
  async update(
    connectorId: string,
    body: ConnectorPatchBody,
  ): Promise<ConfiguredConnector> {
    return patch<ConfiguredConnector>(`/connectors/${connectorId}`, body);
  },

  /** Disconnect (soft delete — clears credentials, flips is_active off). */
  async disconnect(connectorId: string): Promise<void> {
    await del(`/connectors/${connectorId}`);
  },

  /** Sync history for a connector. */
  async listLogs(connectorId: string, limit = 20): Promise<ConnectorSyncLog[]> {
    const res = await get<ApiSchema<'ConnectorSyncLogListResponse'>>(
      `/connectors/${connectorId}/logs`,
      { limit },
    );
    return res.logs ?? [];
  },

  /** Resources exposed by the connected source. */
  async listResources(connectorId: string): Promise<ConnectorResource[]> {
    const res = await get<ApiSchema<'ConnectorResourceListResponse'>>(
      `/connectors/${connectorId}/resources`,
    );
    return res.resources ?? [];
  },

  /** Browse provider-native files, folders, or mail threads without importing. */
  async browse(
    connectorId: string,
    options: {
      parent_id?: string;
      query?: string;
      cursor?: string;
      limit?: number;
    } = {},
  ): Promise<ConnectedSourcePage> {
    return get<ConnectedSourcePage>(`/connectors/${connectorId}/browse`, options);
  },
};
