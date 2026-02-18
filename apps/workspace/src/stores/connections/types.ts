/**
 * Cyrenza Connections Store Types
 */

// =============================================================================
// CONNECTION
// =============================================================================

export type ConnectionProvider =
  | 'google_drive'
  | 'dropbox'
  | 'onedrive'
  | 'notion'
  | 'slack'
  | 'github'
  | 'jira'
  | 'confluence'
  | 'salesforce'
  | 'hubspot'
  | 'zendesk'
  | 'intercom'
  | 'linear'
  | 'asana'
  | 'monday'
  | 'airtable'
  | 'postgres'
  | 'mysql'
  | 'mongodb'
  | 'snowflake'
  | 'bigquery'
  | 'webhook'
  | 'api';

export type ConnectionStatus = 'active' | 'inactive' | 'connected' | 'disconnected' | 'error' | 'expired' | 'pending';

export type ConnectionCategory = 'storage' | 'productivity' | 'crm' | 'database' | 'custom' | 'google' | 'microsoft' | 'automation' | 'other';

export interface Connection {
  connection_id: string;
  workspace_id?: string;
  provider: ConnectionProvider;
  name: string;
  status: ConnectionStatus;
  category: ConnectionCategory;
  config?: ConnectionConfig;
  last_synced_at?: string;
  created_at: string;
  updated_at: string;
  metadata?: ConnectionMetadata;
}

export interface ConnectionConfig {
  auth_type?: 'oauth2' | 'api_key' | 'basic' | 'connection_string';
  scopes?: string[];
  endpoint_url?: string;
  sync_enabled?: boolean;
  sync_interval_minutes?: number;
  sync_frequency?: string;
}

export interface ConnectionMetadata {
  account_name?: string;
  account_email?: string;
  items_synced?: number;
  last_error?: string;
  icon_url?: string;
}

// =============================================================================
// OAUTH
// =============================================================================

export interface OAuthStartRequest {
  provider: ConnectionProvider;
  redirect_uri: string;
  scopes?: string[];
}

export interface OAuthStartResponse {
  auth_url: string;
  state: string;
}

export interface OAuthCallbackRequest {
  provider: ConnectionProvider;
  code: string;
  state: string;
}

// =============================================================================
// CONNECTION REQUESTS
// =============================================================================

export interface CreateConnectionRequest {
  provider: ConnectionProvider;
  name: string;
  config: Partial<ConnectionConfig>;
  credentials?: Record<string, string>;
}

export interface TestConnectionRequest {
  connection_id?: string;
  provider?: ConnectionProvider;
  config?: Partial<ConnectionConfig>;
  credentials?: Record<string, string>;
}

export interface TestConnectionResponse {
  success: boolean;
  message: string;
  latency_ms?: number;
}

// =============================================================================
// PROVIDER INFO
// =============================================================================

export interface ProviderInfo {
  provider: ConnectionProvider;
  name: string;
  category: ConnectionCategory;
  description: string;
  icon_url?: string;
  auth_type: 'oauth2' | 'api_key' | 'basic' | 'connection_string';
  required_scopes?: string[];
  optional_scopes?: string[];
  documentation_url?: string;
}

// =============================================================================
// CONNECTIONS STORE
// =============================================================================

export interface ConnectionsState {
  // Connections
  connections: Map<string, Connection>;
  connectionsByProvider: Map<ConnectionProvider, Connection[]>;
  connectionsByCategory: Map<ConnectionCategory, Connection[]>;

  // Providers
  availableProviders: ProviderInfo[];

  // OAuth
  pendingOAuth: {
    provider: ConnectionProvider;
    state: string;
  } | null;

  // Loading
  isLoading: boolean;
  isTesting: boolean;
  error: string | null;
}

export interface ConnectionsActions {
  // Fetch actions
  fetchConnections: () => Promise<void>;
  fetchConnection: (connectionId: string) => Promise<Connection>;
  fetchAvailableProviders: () => Promise<void>;

  // OAuth actions
  startOAuth: (request: OAuthStartRequest) => Promise<OAuthStartResponse>;
  completeOAuth: (request: OAuthCallbackRequest) => Promise<Connection>;
  cancelOAuth: () => void;

  // CRUD actions
  createConnection: (request: CreateConnectionRequest) => Promise<Connection>;
  updateConnection: (connectionId: string, updates: Partial<Connection>) => Promise<void>;
  deleteConnection: (connectionId: string) => Promise<void>;

  // Sync actions
  syncConnection: (connectionId: string) => Promise<void>;
  testConnection: (request: TestConnectionRequest) => Promise<TestConnectionResponse | undefined>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type ConnectionsStore = ConnectionsState & ConnectionsActions;
