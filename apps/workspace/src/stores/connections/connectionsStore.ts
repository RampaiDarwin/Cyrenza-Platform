/**
 * Cyrenza Connections Store
 *
 * Manages external integrations and data connections.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { connectionsApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  ConnectionsStore,
  ConnectionsState,
  Connection,
  ConnectionProvider,
  ConnectionCategory,
  ProviderInfo,
  OAuthStartRequest,
  OAuthCallbackRequest,
  CreateConnectionRequest,
  TestConnectionRequest,
  TestConnectionResponse,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: ConnectionsState = {
  connections: new Map(),
  connectionsByProvider: new Map(),
  connectionsByCategory: new Map(),
  availableProviders: [],
  pendingOAuth: null,
  isLoading: false,
  isTesting: false,
  error: null,
};

// =============================================================================
// HELPERS
// =============================================================================

// Map API Integration to store Connection
// Handles both old and new backend API response formats
function mapApiConnection(apiConnection: {
  id: string;
  name: string;
  type?: string;
  provider?: string;
  category?: string;
  status?: string;
  account_email?: string;
  connected_at?: string;
  last_synced?: string;
  last_sync_at?: string;
  scopes?: string[];
  created_at?: string;
}): Connection {
  const category = (apiConnection.category || 'other') as ConnectionCategory;
  const provider = (apiConnection.provider || apiConnection.type || apiConnection.name) as ConnectionProvider;
  const status = (apiConnection.status === 'connected' ? 'connected' 
    : apiConnection.status === 'error' ? 'error' 
    : 'disconnected') as 'connected' | 'disconnected' | 'error';
  
  return {
    connection_id: apiConnection.id,
    workspace_id: undefined,
    provider,
    name: apiConnection.name,
    status,
    category,
    config: apiConnection.scopes ? { scopes: apiConnection.scopes } : undefined,
    last_synced_at: apiConnection.last_synced || apiConnection.last_sync_at,
    created_at: apiConnection.created_at || apiConnection.connected_at || new Date().toISOString(),
    updated_at: apiConnection.created_at || apiConnection.connected_at || new Date().toISOString(),
    metadata: apiConnection.account_email ? { account_email: apiConnection.account_email } : undefined,
  };
}

function groupByProvider(connections: Connection[]): Map<ConnectionProvider, Connection[]> {
  const grouped = new Map<ConnectionProvider, Connection[]>();

  connections.forEach((conn) => {
    const existing = grouped.get(conn.provider) || [];
    existing.push(conn);
    grouped.set(conn.provider, existing);
  });

  return grouped;
}

function groupByCategory(connections: Connection[]): Map<ConnectionCategory, Connection[]> {
  const grouped = new Map<ConnectionCategory, Connection[]>();

  connections.forEach((conn) => {
    const existing = grouped.get(conn.category) || [];
    existing.push(conn);
    grouped.set(conn.category, existing);
  });

  return grouped;
}

// =============================================================================
// STORE
// =============================================================================

export const useConnectionsStore = create<ConnectionsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // FETCH ACTIONS
      // =====================================================================

      fetchConnections: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await connectionsApi.list();

          const connections = new Map<string, Connection>();
          const connectionsList: Connection[] = [];

          response.items.forEach((apiConn) => {
            const connection = mapApiConnection(apiConn);
            connections.set(connection.connection_id, connection);
            connectionsList.push(connection);
          });

          set({
            connections,
            connectionsByProvider: groupByProvider(connectionsList),
            connectionsByCategory: groupByCategory(connectionsList),
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchConnection: async (connectionId: string) => {
        const { connections } = get();

        set({ isLoading: true });

        try {
          const apiConn = await connectionsApi.get(connectionId);
          const connection = mapApiConnection(apiConn);

          const newConnections = new Map(connections);
          newConnections.set(connectionId, connection);

          set({
            connections: newConnections,
            connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
            connectionsByCategory: groupByCategory(Array.from(newConnections.values())),
            isLoading: false,
          });

          return connection;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchAvailableProviders: async () => {
        set({ isLoading: true });

        try {
          const response = await connectionsApi.listProviders();

          const providers: ProviderInfo[] = response.providers.map((p) => ({
            provider: (p.type || p.id || p.name) as ConnectionProvider,
            name: p.name,
            category: (p.category || 'other') as ConnectionCategory,
            description: p.description || '',
            icon_url: p.icon_url,
            auth_type: 'oauth2' as const,
            required_scopes: p.scopes || [],
            optional_scopes: [],
            documentation_url: undefined,
          }));

          set({ availableProviders: providers, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // OAUTH ACTIONS
      // =====================================================================

      startOAuth: async (request: OAuthStartRequest) => {
        set({ isLoading: true, error: null });

        try {
          const response = await connectionsApi.getAuthUrl(
            request.provider,
            request.redirect_uri
          );

          set({
            pendingOAuth: {
              provider: request.provider as ConnectionProvider,
              state: response.state,
            },
            isLoading: false,
          });

          return { auth_url: response.auth_url, state: response.state };
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      completeOAuth: async (request: OAuthCallbackRequest) => {
        const { pendingOAuth } = get();

        if (!pendingOAuth || pendingOAuth.state !== request.state) {
          throw new Error('Invalid OAuth state');
        }

        set({ isLoading: true, error: null });

        try {
          const apiConn = await connectionsApi.completeAuth(
            request.provider,
            request.code,
            request.state
          );

          const connection = mapApiConnection(apiConn);

          const { connections } = get();
          const newConnections = new Map(connections);
          newConnections.set(connection.connection_id, connection);

          set({
            connections: newConnections,
            connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
            connectionsByCategory: groupByCategory(Array.from(newConnections.values())),
            pendingOAuth: null,
            isLoading: false,
          });

          eventBus.emit('connections:connected', { connectionId: connection.connection_id, provider: connection.provider });
          return connection;
        } catch (error) {
          set({ pendingOAuth: null, isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      cancelOAuth: () => {
        set({ pendingOAuth: null });
      },

      // =====================================================================
      // CRUD ACTIONS
      // =====================================================================

      createConnection: async (_request: CreateConnectionRequest) => {
        set({ isLoading: true, error: null });

        try {
          // Note: The current API only supports OAuth-based connections
          // For non-OAuth connections, use startOAuth/completeOAuth flow
          throw new Error('Direct connection creation not supported. Use OAuth flow.');
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      updateConnection: async (connectionId: string, updates: Partial<Connection>) => {
        const { connections } = get();
        const connection = connections.get(connectionId);
        if (!connection) return;

        // Optimistic update
        const updatedConnection = { ...connection, ...updates };
        const newConnections = new Map(connections);
        newConnections.set(connectionId, updatedConnection);

        set({
          connections: newConnections,
          connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
          connectionsByCategory: groupByCategory(Array.from(newConnections.values())),
        });

        try {
          await connectionsApi.updateSettings(connectionId, {
            sync_frequency: updates.config?.sync_frequency,
          });
        } catch (error) {
          // Rollback
          set({
            connections,
            connectionsByProvider: groupByProvider(Array.from(connections.values())),
            connectionsByCategory: groupByCategory(Array.from(connections.values())),
          });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteConnection: async (connectionId: string) => {
        const { connections } = get();

        // Optimistic delete
        const newConnections = new Map(connections);
        newConnections.delete(connectionId);

        set({
          connections: newConnections,
          connectionsByProvider: groupByProvider(Array.from(newConnections.values())),
          connectionsByCategory: groupByCategory(Array.from(newConnections.values())),
        });

        try {
          await connectionsApi.disconnect(connectionId);
          const connection = connections.get(connectionId);
          eventBus.emit('connections:disconnected', { connectionId, provider: connection?.provider || '' });
        } catch (error) {
          // Rollback
          set({
            connections,
            connectionsByProvider: groupByProvider(Array.from(connections.values())),
            connectionsByCategory: groupByCategory(Array.from(connections.values())),
          });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // SYNC ACTIONS
      // =====================================================================

      syncConnection: async (connectionId: string) => {
        const { connections } = get();
        const connection = connections.get(connectionId);
        if (!connection) return;

        try {
          await connectionsApi.sync(connectionId);

          // Poll for completion
          const pollSync = async () => {
            const updated = await get().fetchConnection(connectionId);
            if (updated.status === 'connected' || updated.status === 'active') {
              eventBus.emit('connections:sync_completed', { connectionId });
            } else if (updated.status === 'error') {
              set({ error: (updated.metadata?.last_error as string) || 'Sync failed' });
            } else {
              setTimeout(pollSync, 3000);
            }
          };

          pollSync();
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      testConnection: async (request: TestConnectionRequest): Promise<TestConnectionResponse | undefined> => {
        set({ isTesting: true, error: null });

        try {
          if (!request.connection_id) {
            throw new Error('Connection ID is required');
          }
          const response = await connectionsApi.test(request.connection_id);
          set({ isTesting: false });
          return { success: response.success, message: response.message, latency_ms: undefined };
        } catch (error) {
          set({ isTesting: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'ConnectionsStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectConnectionsList = (state: ConnectionsStore) =>
  Array.from(state.connections.values());

export const selectActiveConnections = (state: ConnectionsStore) =>
  Array.from(state.connections.values()).filter((c) => c.status === 'active');

export const selectConnectionsByProvider = (provider: ConnectionProvider) => (state: ConnectionsStore) =>
  state.connectionsByProvider.get(provider) || [];

export const selectConnectionsByCategory = (category: ConnectionCategory) => (state: ConnectionsStore) =>
  state.connectionsByCategory.get(category) || [];

export const selectStorageConnections = (state: ConnectionsStore) =>
  state.connectionsByCategory.get('storage') || [];

export const selectDatabaseConnections = (state: ConnectionsStore) =>
  state.connectionsByCategory.get('database') || [];

export const selectProvidersByCategory = (category: ConnectionCategory) => (state: ConnectionsStore) =>
  state.availableProviders.filter((p) => p.category === category);

export const selectHasConnection = (provider: ConnectionProvider) => (state: ConnectionsStore) =>
  (state.connectionsByProvider.get(provider)?.length || 0) > 0;

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useConnectionsStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useConnectionsStore.getState().reset();
});
