/**
 * Cyrenza Source Connections Store Types
 * 
 * Types for external data source integrations.
 */

// =============================================================================
// CONNECTOR TYPES
// =============================================================================

export type ConnectorType =
  | 'google_drive'
  | 'dropbox'
  | 'onedrive'
  | 'sharepoint'
  | 'notion'
  | 'confluence'
  | 'slack'
  | 'github'
  | 'jira'
  | 'salesforce'
  | 'hubspot'
  | 'zendesk'
  | 'intercom'
  | 'airtable'
  | 'postgres'
  | 'mysql'
  | 'mongodb'
  | 'snowflake'
  | 'bigquery'
  | 'custom_api';

export type ConnectionStatus =
  | 'connected'
  | 'disconnected'
  | 'error'
  | 'pending'
  | 'expired';

export type SyncStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type IngestionStatus =
  | 'pending'
  | 'processing'
  | 'indexed'
  | 'failed'
  | 'skipped';

// =============================================================================
// CONNECTOR
// =============================================================================

export interface Connector {
  connector_id: string;
  type: ConnectorType;
  name: string;
  description: string;
  icon_url?: string;
  auth_type: 'oauth2' | 'api_key' | 'basic' | 'custom';
  is_available: boolean;
  features: string[];
  documentation_url?: string;
}

// =============================================================================
// CONNECTION
// =============================================================================

export interface Connection {
  connection_id: string;
  workspace_id: string;
  connector_type: ConnectorType;
  name: string;
  status: ConnectionStatus;
  account_info?: AccountInfo;
  sync_config: SyncConfig;
  last_sync_at?: string;
  next_sync_at?: string;
  created_at: string;
  updated_at: string;
  error_message?: string;
}

export interface AccountInfo {
  account_id?: string;
  account_name?: string;
  email?: string;
  avatar_url?: string;
}

export interface SyncConfig {
  enabled: boolean;
  frequency: 'manual' | 'hourly' | 'daily' | 'weekly';
  include_patterns?: string[];
  exclude_patterns?: string[];
  max_file_size_mb?: number;
}

// =============================================================================
// SYNC JOB
// =============================================================================

export interface SyncJob {
  job_id: string;
  connection_id: string;
  status: SyncStatus;
  sync_type: 'full' | 'incremental' | 'selective';
  started_at: string;
  completed_at?: string;
  documents_found: number;
  documents_synced: number;
  documents_failed: number;
  bytes_processed: number;
  error_message?: string;
  progress_percent: number;
}

// =============================================================================
// SOURCE (synced document/file from connection)
// =============================================================================

export interface Source {
  source_id: string;
  connection_id: string;
  external_id: string;
  title: string;
  mime_type: string;
  file_size: number;
  ingestion_status: IngestionStatus;
  chunk_count?: number;
  last_synced_at: string;
  external_url?: string;
  metadata?: SourceMetadata;
}

export interface SourceMetadata {
  author?: string;
  created_at?: string;
  modified_at?: string;
  path?: string;
  parent_folder?: string;
  tags?: string[];
}

// =============================================================================
// REQUESTS
// =============================================================================

export interface CreateConnectionRequest {
  connector_type: ConnectorType;
  name: string;
  sync_config?: Partial<SyncConfig>;
}

export interface UpdateConnectionRequest {
  name?: string;
  sync_config?: Partial<SyncConfig>;
}

export interface TriggerSyncRequest {
  sync_type: 'full' | 'incremental' | 'selective';
  document_ids?: string[];
}

// =============================================================================
// STORE
// =============================================================================

export interface SourceConnectionsState {
  // Connectors (available integrations)
  connectors: Connector[];
  
  // Connections (authenticated integrations)
  connections: Map<string, Connection>;
  connectionsByType: Map<ConnectorType, Connection[]>;
  
  // Sync Jobs
  syncJobs: Map<string, SyncJob[]>;
  activeSyncJobs: Map<string, SyncJob>;
  
  // Sources (synced documents)
  sources: Map<string, Source[]>;
  sourcesByConnection: Map<string, Source[]>;
  
  // Selection
  selectedConnectionId: string | null;
  
  // OAuth flow
  oauthPending: boolean;
  oauthConnectorType: ConnectorType | null;
  
  // Loading
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
}

export interface SourceConnectionsActions {
  // Connector actions
  fetchConnectors: () => Promise<void>;
  
  // Connection actions
  fetchConnections: () => Promise<void>;
  fetchConnection: (connectionId: string) => Promise<Connection>;
  createConnection: (request: CreateConnectionRequest) => Promise<{ authUrl: string }>;
  updateConnection: (connectionId: string, request: UpdateConnectionRequest) => Promise<void>;
  deleteConnection: (connectionId: string) => Promise<void>;
  reconnectConnection: (connectionId: string) => Promise<{ authUrl: string }>;
  
  // OAuth actions
  initiateOAuth: (connectorType: ConnectorType, name: string) => Promise<string>;
  completeOAuth: (code: string, state: string) => Promise<Connection>;
  cancelOAuth: () => void;
  
  // Sync actions
  triggerSync: (connectionId: string, request?: TriggerSyncRequest) => Promise<SyncJob>;
  cancelSync: (connectionId: string, jobId: string) => Promise<void>;
  fetchSyncJobs: (connectionId: string) => Promise<SyncJob[]>;
  fetchActiveSyncJob: (connectionId: string) => Promise<SyncJob | null>;
  
  // Source actions
  fetchSources: (connectionId: string, page?: number, limit?: number) => Promise<void>;
  searchSources: (connectionId: string, query: string) => Promise<Source[]>;
  reindexSource: (connectionId: string, sourceId: string) => Promise<void>;
  
  // Selection
  selectConnection: (connectionId: string | null) => void;
  
  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type SourceConnectionsStore = SourceConnectionsState & SourceConnectionsActions;
