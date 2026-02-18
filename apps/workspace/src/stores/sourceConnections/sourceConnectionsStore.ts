/**
 * Cyrenza Source Connections Store
 *
 * Manages external data source integrations (Google Drive, Dropbox, etc.).
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { sourceConnectionsApi } from '@/lib/api';
import type {
  Connector as ApiConnector,
  Connection as ApiConnection,
  SyncJob as ApiSyncJob,
  SourceDocument as ApiSourceDocument,
  ConnectorType as ApiConnectorType,
} from '@/lib/api/sourceConnections';
import { isSilentError } from '@/lib/api/errors';
import type {
  SourceConnectionsStore,
  SourceConnectionsState,
  Connector,
  ConnectorType,
  Connection,
  ConnectionStatus,
  SyncJob,
  SyncStatus,
  Source,
  IngestionStatus,
  CreateConnectionRequest,
  UpdateConnectionRequest,
  TriggerSyncRequest,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: SourceConnectionsState = {
  connectors: [],
  connections: new Map(),
  connectionsByType: new Map(),
  syncJobs: new Map(),
  activeSyncJobs: new Map(),
  sources: new Map(),
  sourcesByConnection: new Map(),
  selectedConnectionId: null,
  oauthPending: false,
  oauthConnectorType: null,
  isLoading: false,
  isSyncing: false,
  error: null,
};

// =============================================================================
// HELPERS
// =============================================================================

function mapApiConnector(apiConnector: ApiConnector): Connector {
  return {
    connector_id: apiConnector.connector_type,
    type: apiConnector.connector_type as ConnectorType,
    name: apiConnector.name,
    description: apiConnector.description,
    icon_url: apiConnector.icon_url ?? undefined,
    auth_type: apiConnector.oauth_required ? 'oauth2' : 'api_key',
    is_available: true,
    features: apiConnector.supported_file_types || [],
    documentation_url: undefined,
  };
}

function mapApiConnection(apiConnection: ApiConnection): Connection {
  // Map API status to store status
  const statusMap: Record<string, ConnectionStatus> = {
    'pending_auth': 'pending',
    'active': 'connected',
    'paused': 'disconnected',
    'error': 'error',
    'revoked': 'expired',
    'expired': 'expired',
  };

  return {
    connection_id: apiConnection.connection_id,
    workspace_id: apiConnection.workspace_id,
    connector_type: apiConnection.connector_type as ConnectorType,
    name: apiConnection.name,
    status: statusMap[apiConnection.status] || 'disconnected',
    account_info: undefined, // Not in API response
    sync_config: {
      enabled: apiConnection.auto_sync,
      frequency: 'daily', // API uses cron, default to daily
      include_patterns: undefined,
      exclude_patterns: undefined,
    },
    last_sync_at: apiConnection.last_sync_at ?? undefined,
    next_sync_at: apiConnection.next_sync_at ?? undefined,
    created_at: apiConnection.created_at,
    updated_at: apiConnection.updated_at,
    error_message: apiConnection.error_message ?? undefined,
  };
}

function mapApiSyncJob(apiJob: ApiSyncJob): SyncJob {
  return {
    job_id: apiJob.sync_job_id,
    connection_id: apiJob.connection_id,
    status: apiJob.status as SyncStatus,
    sync_type: apiJob.sync_type as SyncJob['sync_type'],
    started_at: apiJob.started_at ?? new Date().toISOString(),
    completed_at: apiJob.completed_at ?? undefined,
    documents_found: apiJob.items_discovered || 0,
    documents_synced: apiJob.items_processed || 0,
    documents_failed: apiJob.items_failed || 0,
    bytes_processed: apiJob.bytes_transferred || 0,
    error_message: apiJob.error_message ?? undefined,
    progress_percent: apiJob.items_discovered > 0 
      ? Math.round((apiJob.items_processed / apiJob.items_discovered) * 100) 
      : 0,
  };
}

function mapApiSource(apiDoc: ApiSourceDocument): Source {
  return {
    source_id: apiDoc.source_id,
    connection_id: apiDoc.connector_id,
    external_id: apiDoc.connector_resource_id,
    title: apiDoc.title,
    mime_type: apiDoc.mime_type,
    file_size: apiDoc.size_bytes || 0,
    ingestion_status: mapIngestionStatus(apiDoc.ingestion_status),
    chunk_count: undefined, // Not in API
    last_synced_at: apiDoc.provenance?.last_synced_at || apiDoc.updated_at,
    external_url: apiDoc.provider_url ?? undefined,
    metadata: {
      author: apiDoc.created_by,
      created_at: apiDoc.created_at,
      modified_at: apiDoc.updated_at,
    },
  };
}

function mapIngestionStatus(status: string): IngestionStatus {
  const statusMap: Record<string, IngestionStatus> = {
    'pending': 'pending',
    'fetching': 'processing',
    'extracted': 'processing',
    'indexed': 'indexed',
    'error': 'failed',
    'quarantined': 'skipped',
  };
  return statusMap[status] || 'pending';
}

function groupConnectionsByType(connections: Connection[]): Map<ConnectorType, Connection[]> {
  const grouped = new Map<ConnectorType, Connection[]>();
  connections.forEach((conn) => {
    const existing = grouped.get(conn.connector_type) || [];
    existing.push(conn);
    grouped.set(conn.connector_type, existing);
  });
  return grouped;
}

// =============================================================================
// STORE
// =============================================================================

export const useSourceConnectionsStore = create<SourceConnectionsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // CONNECTOR ACTIONS
      // =====================================================================

      fetchConnectors: async () => {
        set({ isLoading: true, error: null });

        try {
          const apiConnectors = await sourceConnectionsApi.listConnectors();
          const connectors = apiConnectors.map(mapApiConnector);
          set({ connectors, isLoading: false });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch connectors:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      // =====================================================================
      // CONNECTION ACTIONS
      // =====================================================================

      fetchConnections: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await sourceConnectionsApi.listConnections();
          
          const connections = new Map<string, Connection>();
          const connectionsList: Connection[] = [];

          response.items.forEach((apiConn) => {
            const conn = mapApiConnection(apiConn);
            connections.set(conn.connection_id, conn);
            connectionsList.push(conn);
          });

          set({
            connections,
            connectionsByType: groupConnectionsByType(connectionsList),
            isLoading: false,
          });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch connections:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      fetchConnection: async (connectionId: string) => {
        const { connections } = get();

        // Return cached if available
        const cached = connections.get(connectionId);
        if (cached) return cached;

        set({ isLoading: true });

        try {
          const apiConn = await sourceConnectionsApi.getConnection(connectionId);
          const conn = mapApiConnection(apiConn);

          const newConnections = new Map(connections);
          newConnections.set(connectionId, conn);

          set({ connections: newConnections, isLoading: false });
          return conn;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      createConnection: async (request: CreateConnectionRequest) => {
        set({ isLoading: true, error: null, oauthPending: true, oauthConnectorType: request.connector_type });

        try {
          // First create the connection
          const connection = await sourceConnectionsApi.createConnection({
            connector_type: request.connector_type as ApiConnectorType,
            name: request.name,
            workspace_id: '', // Will be set by API based on context
            auto_sync: request.sync_config?.enabled ?? true,
          });

          // Then initiate OAuth
          const oauthResponse = await sourceConnectionsApi.initOAuth(
            connection.connection_id,
            window.location.origin + '/oauth/callback'
          );

          set({ isLoading: false });
          return { authUrl: oauthResponse.authorization_url };
        } catch (error) {
          set({ isLoading: false, oauthPending: false, oauthConnectorType: null, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      updateConnection: async (connectionId: string, request: UpdateConnectionRequest) => {
        set({ isLoading: true, error: null });

        try {
          const apiConn = await sourceConnectionsApi.updateConnection(connectionId, {
            name: request.name,
            auto_sync: request.sync_config?.enabled,
          });
          const conn = mapApiConnection(apiConn);

          const connections = new Map(get().connections);
          connections.set(connectionId, conn);

          const connectionsList = Array.from(connections.values());
          set({
            connections,
            connectionsByType: groupConnectionsByType(connectionsList),
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteConnection: async (connectionId: string) => {
        set({ isLoading: true, error: null });

        try {
          await sourceConnectionsApi.deleteConnection(connectionId);

          const connections = new Map(get().connections);
          connections.delete(connectionId);

          const connectionsList = Array.from(connections.values());
          set({
            connections,
            connectionsByType: groupConnectionsByType(connectionsList),
            isLoading: false,
            selectedConnectionId: get().selectedConnectionId === connectionId ? null : get().selectedConnectionId,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      reconnectConnection: async (connectionId: string) => {
        const conn = get().connections.get(connectionId);
        if (!conn) throw new Error('Connection not found');

        set({ oauthPending: true, oauthConnectorType: conn.connector_type });

        try {
          const response = await sourceConnectionsApi.initOAuth(
            connectionId,
            window.location.origin + '/oauth/callback'
          );
          return { authUrl: response.authorization_url };
        } catch (error) {
          set({ oauthPending: false, oauthConnectorType: null, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // OAUTH ACTIONS
      // =====================================================================

      initiateOAuth: async (connectorType: ConnectorType, name: string) => {
        set({ oauthPending: true, oauthConnectorType: connectorType, error: null });

        try {
          // First create the connection
          const connection = await sourceConnectionsApi.createConnection({
            connector_type: connectorType as ApiConnectorType,
            name,
            workspace_id: '', // Will be set by API
          });

          // Then init OAuth
          const response = await sourceConnectionsApi.initOAuth(
            connection.connection_id,
            window.location.origin + '/oauth/callback'
          );
          return response.authorization_url;
        } catch (error) {
          set({ oauthPending: false, oauthConnectorType: null, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      completeOAuth: async (code: string, state: string) => {
        set({ isLoading: true });

        try {
          const response = await sourceConnectionsApi.handleOAuthCallback(code, state);
          
          // Fetch the connection after OAuth completion
          const apiConn = await sourceConnectionsApi.getConnection(response.connection_id);
          const conn = mapApiConnection(apiConn);

          const connections = new Map(get().connections);
          connections.set(conn.connection_id, conn);

          const connectionsList = Array.from(connections.values());
          set({
            connections,
            connectionsByType: groupConnectionsByType(connectionsList),
            isLoading: false,
            oauthPending: false,
            oauthConnectorType: null,
          });

          return conn;
        } catch (error) {
          set({ isLoading: false, oauthPending: false, oauthConnectorType: null, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      cancelOAuth: () => {
        set({ oauthPending: false, oauthConnectorType: null });
      },

      // =====================================================================
      // SYNC ACTIONS
      // =====================================================================

      triggerSync: async (connectionId: string, request?: TriggerSyncRequest) => {
        set({ isSyncing: true, error: null });

        try {
          const apiJob = await sourceConnectionsApi.triggerSync(connectionId, {
            sync_type: request?.sync_type || 'incremental',
          });

          const job = mapApiSyncJob(apiJob);

          // Update active sync jobs
          const activeSyncJobs = new Map(get().activeSyncJobs);
          activeSyncJobs.set(connectionId, job);

          set({ activeSyncJobs, isSyncing: false });

          // Start polling for status
          pollSyncStatus(connectionId, job.job_id, get, set);

          return job;
        } catch (error) {
          set({ isSyncing: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      cancelSync: async (connectionId: string, jobId: string) => {
        try {
          await sourceConnectionsApi.cancelSync(jobId);

          const activeSyncJobs = new Map(get().activeSyncJobs);
          activeSyncJobs.delete(connectionId);
          set({ activeSyncJobs });
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchSyncJobs: async (connectionId: string) => {
        try {
          const response = await sourceConnectionsApi.listSyncJobs(connectionId);
          const jobs = response.items.map(mapApiSyncJob);

          const syncJobs = new Map(get().syncJobs);
          syncJobs.set(connectionId, jobs);
          set({ syncJobs });

          return jobs;
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchActiveSyncJob: async (connectionId: string) => {
        try {
          const jobs = await get().fetchSyncJobs(connectionId);
          const activeJob = jobs.find((j) => j.status === 'running' || j.status === 'pending');
          
          if (activeJob) {
            const activeSyncJobs = new Map(get().activeSyncJobs);
            activeSyncJobs.set(connectionId, activeJob);
            set({ activeSyncJobs });
          }

          return activeJob || null;
        } catch {
          return null;
        }
      },

      // =====================================================================
      // SOURCE ACTIONS
      // =====================================================================

      fetchSources: async (connectionId: string, page = 1, limit = 50) => {
        set({ isLoading: true, error: null });

        try {
          const response = await sourceConnectionsApi.listSources({
            connection_id: connectionId,
            page,
            page_size: limit,
          });
          const sources = response.items.map(mapApiSource);

          const sourcesByConnection = new Map(get().sourcesByConnection);
          sourcesByConnection.set(connectionId, sources);

          set({ sourcesByConnection, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      searchSources: async (connectionId: string, query: string) => {
        try {
          // Note: API doesn't have search param, we filter client-side
          const response = await sourceConnectionsApi.listSources({
            connection_id: connectionId,
          });
          const allSources = response.items.map(mapApiSource);
          // Simple client-side filtering
          return allSources.filter(source => 
            source.title.toLowerCase().includes(query.toLowerCase())
          );
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      reindexSource: async (_connectionId: string, sourceId: string) => {
        try {
          // Re-enable ingestion to trigger reindex
          await sourceConnectionsApi.updateSource(sourceId, { ingest_to_rag: true });
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // SELECTION ACTIONS
      // =====================================================================

      selectConnection: (connectionId: string | null) => {
        set({ selectedConnectionId: connectionId });
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error: string | null) => {
        set({ error });
      },

      reset: () => {
        set(initialState);
      },
    }),
    { name: 'source-connections-store' }
  )
);

// =============================================================================
// POLLING HELPER (outside store to avoid circular ref)
// =============================================================================

function pollSyncStatus(
  connectionId: string,
  jobId: string,
  get: () => SourceConnectionsStore,
  set: (state: Partial<SourceConnectionsState>) => void
) {
  const poll = async () => {
    try {
      const job = await sourceConnectionsApi.getSyncJob(jobId);
      const mappedJob = mapApiSyncJob(job);

      const activeSyncJobs = new Map(get().activeSyncJobs);

      if (mappedJob.status === 'completed' || mappedJob.status === 'failed' || mappedJob.status === 'cancelled') {
        activeSyncJobs.delete(connectionId);
        set({ activeSyncJobs });

        // Refresh connection to get updated last_sync_at
        await get().fetchConnection(connectionId);
      } else {
        activeSyncJobs.set(connectionId, mappedJob);
        set({ activeSyncJobs });
        
        // Continue polling
        setTimeout(poll, 3000);
      }
    } catch {
      // Stop polling on error
      const activeSyncJobs = new Map(get().activeSyncJobs);
      activeSyncJobs.delete(connectionId);
      set({ activeSyncJobs });
    }
  };

  setTimeout(poll, 2000);
}

// =============================================================================
// SELECTORS
// =============================================================================

export const selectConnectors = (state: SourceConnectionsStore) =>
  state.connectors;

export const selectAvailableConnectors = (state: SourceConnectionsStore) =>
  state.connectors.filter((c) => c.is_available);

export const selectConnection = (connectionId: string) => (state: SourceConnectionsStore) =>
  state.connections.get(connectionId);

export const selectConnectionsList = (state: SourceConnectionsStore) =>
  Array.from(state.connections.values());

export const selectConnectionsByType = (type: ConnectorType) => (state: SourceConnectionsStore) =>
  state.connectionsByType.get(type) || [];

export const selectActiveConnections = (state: SourceConnectionsStore) =>
  Array.from(state.connections.values()).filter((c) => c.status === 'connected');

export const selectSelectedConnection = (state: SourceConnectionsStore) =>
  state.selectedConnectionId ? state.connections.get(state.selectedConnectionId) : null;

export const selectActiveSyncJob = (connectionId: string) => (state: SourceConnectionsStore) =>
  state.activeSyncJobs.get(connectionId);

export const selectSyncJobs = (connectionId: string) => (state: SourceConnectionsStore) =>
  state.syncJobs.get(connectionId) || [];

export const selectSources = (connectionId: string) => (state: SourceConnectionsStore) =>
  state.sourcesByConnection.get(connectionId) || [];

export const selectIsOAuthPending = (state: SourceConnectionsStore) =>
  state.oauthPending;

export const selectIsLoading = (state: SourceConnectionsStore) =>
  state.isLoading;

export const selectIsSyncing = (state: SourceConnectionsStore) =>
  state.isSyncing;
