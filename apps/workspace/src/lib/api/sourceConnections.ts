/**
 * Cyrenza Source Connections API
 * 
 * External source connector management endpoints.
 * Backend: /v1/sources/*
 * 
 * This API handles:
 * - Connectors: Available connector types (Google Drive, Slack, Notion, etc.)
 * - Connections: User's configured connections with OAuth
 * - Sources: Synced documents from connections
 * - Sync Jobs: Tracking sync operations
 */

import { get, post, patch, del } from './client';

// =============================================================================
// CONNECTOR TYPES
// =============================================================================

/**
 * Available connector types
 */
export type ConnectorType =
  | 'google_drive'   // Google Drive integration
  | 'slack'          // Slack channels
  | 'notion'         // Notion workspaces
  | 'github'         // GitHub repositories
  | 'sharepoint'     // Microsoft SharePoint
  | 'dropbox'        // Dropbox folders
  | 'confluence'     // Atlassian Confluence
  | 'jira'           // Atlassian Jira
  | 'custom_api'     // Custom API endpoint
  | 'webhook';       // Webhook receiver

/**
 * Connection status
 */
export type ConnectionStatus =
  | 'pending_auth'   // Awaiting OAuth authorization
  | 'active'         // Connected and working
  | 'paused'         // User-paused syncing
  | 'error'          // Connection error occurred
  | 'revoked'        // OAuth tokens revoked
  | 'expired';       // Tokens expired, needs re-auth

/**
 * Sync types
 */
export type SyncType = 'full' | 'incremental' | 'selective';

/**
 * Sync job status
 */
export type SyncStatus = 
  | 'pending' 
  | 'running' 
  | 'completed' 
  | 'failed' 
  | 'cancelled' 
  | 'partial';

/**
 * Ingestion status for source documents
 */
export type IngestionStatus =
  | 'pending'      // Queued
  | 'fetching'     // Downloading
  | 'extracted'    // Document intelligence done
  | 'indexed'      // RAG indexed
  | 'error'        // Failed
  | 'quarantined'; // Flagged for review

// =============================================================================
// CONNECTOR TYPES
// =============================================================================

/**
 * Connector info
 */
export interface Connector {
  connector_type: ConnectorType;
  name: string;
  description: string;
  icon_url: string | null;
  category: string;
  oauth_required: boolean;
  required_scopes: string[];
  optional_scopes: string[];
  config_schema: Record<string, unknown>;
  supports_incremental_sync: boolean;
  supported_file_types: string[];
}

// =============================================================================
// CONNECTION TYPES
// =============================================================================

/**
 * Create connection request
 */
export interface ConnectionCreateRequest {
  connector_type: ConnectorType;
  name: string;
  workspace_id: string;
  config?: Record<string, unknown>;
  sync_schedule?: string;          // Cron expression
  auto_sync?: boolean;             // Default: true
  ingest_to_rag?: boolean;         // Default: true
}

/**
 * Connection response
 */
export interface Connection {
  connection_id: string;
  tenant_id: string;
  workspace_id: string;
  connector_type: ConnectorType;
  name: string;
  status: ConnectionStatus;
  config: Record<string, unknown>;
  sync_schedule: string | null;
  auto_sync: boolean;
  ingest_to_rag: boolean;
  last_sync_at: string | null;
  next_sync_at: string | null;
  error_message: string | null;
  source_count: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

/**
 * OAuth init response
 */
export interface OAuthInitResponse {
  authorization_url: string;
  state: string;
  expires_at: string;
}

/**
 * OAuth callback response
 */
export interface OAuthCallbackResponse {
  connection_id: string;
  status: ConnectionStatus;
  scopes_granted: string[];
  expires_at: string | null;
}

// =============================================================================
// SYNC JOB TYPES
// =============================================================================

/**
 * Sync job response
 */
export interface SyncJob {
  sync_job_id: string;
  connection_id: string;
  tenant_id: string;
  sync_type: SyncType;
  status: SyncStatus;
  started_at: string | null;
  completed_at: string | null;
  items_discovered: number;
  items_processed: number;
  items_failed: number;
  items_skipped: number;
  bytes_transferred: number;
  error_message: string | null;
  checkpoint: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

/**
 * Trigger sync request
 */
export interface TriggerSyncRequest {
  sync_type?: SyncType;            // full | incremental | selective
  resource_ids?: string[];         // For selective sync
  force?: boolean;                 // Force even if recent
  priority?: number;               // 0-10, higher = urgent
}

// =============================================================================
// SOURCE DOCUMENT TYPES
// =============================================================================

/**
 * Source provenance info
 */
export interface SourceProvenance {
  source_type: 'user_upload' | 'connector' | 'agent';
  source_connection_id: string | null;
  connector_run_id: string | null;
  first_seen_at: string;
  last_synced_at: string;
}

/**
 * Extracted entity from document
 */
export interface ExtractedEntity {
  type: string;
  value: string;
  confidence: number;
  start_offset: number;
  end_offset: number;
}

/**
 * Source document
 */
export interface SourceDocument {
  source_id: string;
  tenant_id: string;
  workspace_id: string;
  connector_id: string;
  connector_resource_id: string;   // External ID
  provider_url: string | null;     // Link to external source
  title: string;
  mime_type: string;
  size_bytes: number;
  digest: string;                  // Content hash
  vault_file_id: string | null;    // Local file reference
  ingestion_status: IngestionStatus;
  extracted_text_snippet: string | null;
  extracted_entities: ExtractedEntity[];
  sensitivity_labels: string[];
  provenance: SourceProvenance;
  version: number;
  is_quarantined: boolean;
  ingest_to_rag: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

/**
 * Source list response
 */
export interface SourceListResponse {
  items: SourceDocument[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

// =============================================================================
// API
// =============================================================================

export const sourceConnectionsApi = {
  // =========================================================================
  // CONNECTORS
  // =========================================================================

  /**
   * List available connector types
   * Backend: GET /v1/sources/connectors
   */
  async listConnectors(): Promise<Connector[]> {
    const response = await get<{ connectors: Connector[] }>('/sources/connectors');
    return response.connectors;
  },

  /**
   * Get connector info
   * Backend: GET /v1/sources/connectors/{type}
   */
  async getConnector(connectorType: ConnectorType): Promise<Connector> {
    return get<Connector>(`/sources/connectors/${connectorType}`);
  },

  // =========================================================================
  // CONNECTIONS
  // =========================================================================

  /**
   * List connections
   * Backend: GET /v1/sources/connections
   */
  async listConnections(options?: {
    status?: ConnectionStatus;
    connector_type?: ConnectorType;
    page?: number;
    page_size?: number;
  }): Promise<{ items: Connection[]; total: number; has_more: boolean }> {
    return get('/sources/connections', options);
  },

  /**
   * Create connection
   * Backend: POST /v1/sources/connections
   */
  async createConnection(request: ConnectionCreateRequest): Promise<Connection> {
    return post<Connection>('/sources/connections', request);
  },

  /**
   * Get connection
   * Backend: GET /v1/sources/connections/{id}
   */
  async getConnection(connectionId: string): Promise<Connection> {
    return get<Connection>(`/sources/connections/${connectionId}`);
  },

  /**
   * Update connection
   * Backend: PATCH /v1/sources/connections/{id}
   */
  async updateConnection(
    connectionId: string,
    updates: Partial<Omit<ConnectionCreateRequest, 'connector_type' | 'workspace_id'>>
  ): Promise<Connection> {
    return patch<Connection>(`/sources/connections/${connectionId}`, updates);
  },

  /**
   * Delete connection
   * Backend: DELETE /v1/sources/connections/{id}
   */
  async deleteConnection(connectionId: string): Promise<void> {
    return del(`/sources/connections/${connectionId}`);
  },

  /**
   * Revoke OAuth tokens
   * Backend: POST /v1/sources/connections/{id}/revoke
   */
  async revokeConnection(connectionId: string): Promise<void> {
    return post(`/sources/connections/${connectionId}/revoke`, {});
  },

  // =========================================================================
  // OAUTH
  // =========================================================================

  /**
   * Initialize OAuth flow
   * Backend: POST /v1/sources/oauth/init
   */
  async initOAuth(
    connectionId: string,
    redirectUri: string,
    scopes?: string[]
  ): Promise<OAuthInitResponse> {
    return post<OAuthInitResponse>('/sources/oauth/init', {
      connection_id: connectionId,
      redirect_uri: redirectUri,
      scopes,
    });
  },

  /**
   * Handle OAuth callback
   * Backend: POST /v1/sources/oauth/callback
   */
  async handleOAuthCallback(
    code: string,
    state: string,
    error?: string,
    errorDescription?: string
  ): Promise<OAuthCallbackResponse> {
    return post<OAuthCallbackResponse>('/sources/oauth/callback', {
      code,
      state,
      error,
      error_description: errorDescription,
    });
  },

  // =========================================================================
  // SYNC OPERATIONS
  // =========================================================================

  /**
   * Trigger sync
   * Backend: POST /v1/sources/connections/{id}/sync
   */
  async triggerSync(
    connectionId: string,
    options?: TriggerSyncRequest
  ): Promise<SyncJob> {
    return post<SyncJob>(`/sources/connections/${connectionId}/sync`, options || {});
  },

  /**
   * List sync jobs for connection
   * Backend: GET /v1/sources/connections/{id}/sync-jobs
   */
  async listSyncJobs(
    connectionId: string,
    options?: { page?: number; page_size?: number }
  ): Promise<{ items: SyncJob[]; total: number; has_more: boolean }> {
    return get(`/sources/connections/${connectionId}/sync-jobs`, options);
  },

  /**
   * Get sync job details
   * Backend: GET /v1/sources/sync-jobs/{job_id}
   */
  async getSyncJob(jobId: string): Promise<SyncJob> {
    return get<SyncJob>(`/sources/sync-jobs/${jobId}`);
  },

  /**
   * Cancel sync job
   * Backend: POST /v1/sources/sync-jobs/{job_id}/cancel
   */
  async cancelSync(jobId: string): Promise<SyncJob> {
    return post<SyncJob>(`/sources/sync-jobs/${jobId}/cancel`, {});
  },

  // =========================================================================
  // SOURCE DOCUMENTS
  // =========================================================================

  /**
   * List source documents
   * Backend: GET /v1/sources
   */
  async listSources(options?: {
    connection_id?: string;
    ingestion_status?: IngestionStatus;
    page?: number;
    page_size?: number;
  }): Promise<SourceListResponse> {
    return get<SourceListResponse>('/sources', options);
  },

  /**
   * Get source document
   * Backend: GET /v1/sources/{id}
   */
  async getSource(sourceId: string): Promise<SourceDocument> {
    return get<SourceDocument>(`/sources/${sourceId}`);
  },

  /**
   * Update source metadata
   * Backend: PATCH /v1/sources/{id}
   */
  async updateSource(
    sourceId: string,
    updates: { ingest_to_rag?: boolean; sensitivity_labels?: string[] }
  ): Promise<SourceDocument> {
    return patch<SourceDocument>(`/sources/${sourceId}`, updates);
  },

  /**
   * Delete source
   * Backend: DELETE /v1/sources/{id}
   */
  async deleteSource(sourceId: string): Promise<void> {
    return del(`/sources/${sourceId}`);
  },

  /**
   * Copy source to another workspace
   * Backend: POST /v1/sources/{id}/copy
   */
  async copySource(
    sourceId: string,
    targetWorkspaceId: string
  ): Promise<{ new_source_id: string; target_workspace_id: string }> {
    return post(`/sources/${sourceId}/copy`, {
      target_workspace_id: targetWorkspaceId,
    });
  },
};
