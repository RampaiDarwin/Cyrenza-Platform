/**
 * Cyrenza Source Connections API
 *
 * External source connector management endpoints.
 * Backend: /v1/connections/* and /v1/sources/*
 *
 * [v4] All endpoints stubbed — not available in v4 backend.
 */

// =============================================================================
// CONNECTOR TYPES
// =============================================================================

export type ConnectorType =
  | 'google_drive'
  | 'slack'
  | 'notion'
  | 'github'
  | 'sharepoint'
  | 'dropbox'
  | 'confluence'
  | 'jira'
  | 'custom_api'
  | 'webhook';

export type ConnectionStatus =
  | 'pending_auth'
  | 'active'
  | 'paused'
  | 'error'
  | 'revoked'
  | 'expired';

export type SyncType = 'full' | 'incremental' | 'selective';

export type SyncStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'partial';

export type IngestionStatus =
  | 'pending'
  | 'fetching'
  | 'extracted'
  | 'indexed'
  | 'error'
  | 'quarantined';

// =============================================================================
// CONNECTOR TYPES
// =============================================================================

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

export interface ConnectionCreateRequest {
  connector_type: ConnectorType;
  name: string;
  workspace_id: string;
  config?: Record<string, unknown>;
  sync_schedule?: string;
  auto_sync?: boolean;
  ingest_to_rag?: boolean;
}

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

export interface OAuthInitResponse {
  authorization_url: string;
  state: string;
  expires_at: string;
}

export interface OAuthCallbackResponse {
  connection_id: string;
  status: ConnectionStatus;
  scopes_granted: string[];
  expires_at: string | null;
}

// =============================================================================
// SYNC JOB TYPES
// =============================================================================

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

export interface TriggerSyncRequest {
  sync_type?: SyncType;
  resource_ids?: string[];
  force?: boolean;
  priority?: number;
}

// =============================================================================
// SOURCE DOCUMENT TYPES
// =============================================================================

export interface SourceProvenance {
  source_type: 'user_upload' | 'connector' | 'agent';
  source_connection_id: string | null;
  connector_run_id: string | null;
  first_seen_at: string;
  last_synced_at: string;
}

export interface ExtractedEntity {
  type: string;
  value: string;
  confidence: number;
  start_offset: number;
  end_offset: number;
}

export interface SourceDocument {
  source_id: string;
  tenant_id: string;
  workspace_id: string;
  connector_id: string;
  connector_resource_id: string;
  provider_url: string | null;
  title: string;
  mime_type: string;
  size_bytes: number;
  digest: string;
  vault_file_id: string | null;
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

  async listConnectors(): Promise<Connector[]> {
    console.warn('[v4] sourceConnections.listConnectors not available');
    return [];
  },

  async getConnector(_connectorType: ConnectorType): Promise<Connector> {
    console.warn('[v4] sourceConnections.getConnector not available');
    throw new Error('[v4] getConnector endpoint removed');
  },

  // =========================================================================
  // CONNECTIONS
  // =========================================================================

  async listConnections(_options?: {
    status?: ConnectionStatus;
    connector_type?: ConnectorType;
    page?: number;
    page_size?: number;
  }): Promise<{ items: Connection[]; total: number; has_more: boolean }> {
    console.warn('[v4] sourceConnections.listConnections not available');
    return { items: [], total: 0, has_more: false };
  },

  async createConnection(_request: ConnectionCreateRequest): Promise<Connection> {
    console.warn('[v4] sourceConnections.createConnection not available');
    throw new Error('[v4] createConnection endpoint removed');
  },

  async getConnection(_connectionId: string): Promise<Connection> {
    console.warn('[v4] sourceConnections.getConnection not available');
    throw new Error('[v4] getConnection endpoint removed');
  },

  async updateConnection(
    _connectionId: string,
    _updates: Partial<Omit<ConnectionCreateRequest, 'connector_type' | 'workspace_id'>>
  ): Promise<Connection> {
    console.warn('[v4] sourceConnections.updateConnection not available');
    throw new Error('[v4] updateConnection endpoint removed');
  },

  async deleteConnection(_connectionId: string): Promise<void> {
    console.warn('[v4] sourceConnections.deleteConnection not available');
    throw new Error('[v4] deleteConnection endpoint removed');
  },

  async revokeConnection(_connectionId: string): Promise<void> {
    console.warn('[v4] sourceConnections.revokeConnection not available');
    throw new Error('[v4] revokeConnection endpoint removed');
  },

  // =========================================================================
  // OAUTH
  // =========================================================================

  async initOAuth(
    _connectionId: string,
    _redirectUri: string,
    _scopes?: string[]
  ): Promise<OAuthInitResponse> {
    console.warn('[v4] sourceConnections.initOAuth not available');
    throw new Error('[v4] initOAuth endpoint removed');
  },

  async handleOAuthCallback(
    _code: string,
    _state: string,
    _error?: string,
    _errorDescription?: string
  ): Promise<OAuthCallbackResponse> {
    console.warn('[v4] sourceConnections.handleOAuthCallback not available');
    throw new Error('[v4] handleOAuthCallback endpoint removed');
  },

  // =========================================================================
  // SYNC OPERATIONS
  // =========================================================================

  async triggerSync(
    _connectionId: string,
    _options?: TriggerSyncRequest
  ): Promise<SyncJob> {
    console.warn('[v4] sourceConnections.triggerSync not available');
    throw new Error('[v4] triggerSync endpoint removed');
  },

  async getSyncStatus(
    _connectionId: string
  ): Promise<SyncJob> {
    console.warn('[v4] sourceConnections.getSyncStatus not available');
    throw new Error('[v4] getSyncStatus endpoint removed');
  },

  async listSyncJobs(
    _connectionId: string,
    _options?: { page?: number; page_size?: number }
  ): Promise<{ items: SyncJob[]; total: number; has_more: boolean }> {
    console.warn('[v4] sourceConnections.listSyncJobs not available');
    return { items: [], total: 0, has_more: false };
  },

  async getSyncJob(_jobId: string): Promise<SyncJob> {
    console.warn('[v4] sourceConnections.getSyncJob not available');
    throw new Error('[v4] getSyncJob endpoint removed');
  },

  async cancelSync(_jobId: string): Promise<SyncJob> {
    console.warn('[v4] sourceConnections.cancelSync not available');
    throw new Error('[v4] cancelSync endpoint removed');
  },

  // =========================================================================
  // SOURCE DOCUMENTS
  // =========================================================================

  async listSources(_options?: {
    connection_id?: string;
    ingestion_status?: IngestionStatus;
    page?: number;
    page_size?: number;
  }): Promise<SourceListResponse> {
    console.warn('[v4] sourceConnections.listSources not available');
    return { items: [], total: 0, page: 1, page_size: 20, has_more: false };
  },

  async getSource(_sourceId: string): Promise<SourceDocument> {
    console.warn('[v4] sourceConnections.getSource not available');
    throw new Error('[v4] getSource endpoint removed');
  },

  async updateSource(
    _sourceId: string,
    _updates: { name?: string; config?: Record<string, unknown>; enabled?: boolean; ingest_to_rag?: boolean; sensitivity_labels?: string[] }
  ): Promise<SourceDocument> {
    console.warn('[v4] sourceConnections.updateSource not available');
    throw new Error('[v4] updateSource endpoint removed');
  },

  async deleteSource(_sourceId: string): Promise<void> {
    console.warn('[v4] sourceConnections.deleteSource not available');
    throw new Error('[v4] deleteSource endpoint removed');
  },

  async copySource(
    _sourceId: string,
    _targetWorkspaceId: string
  ): Promise<{ new_source_id: string; target_workspace_id: string }> {
    console.warn('[v4] sourceConnections.copySource not available');
    throw new Error('[v4] copySource endpoint removed');
  },
};
