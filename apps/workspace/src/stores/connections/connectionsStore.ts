/**
 * Cyrenza Connectors Store
 *
 * Drives the connect-your-sources surface off the live backend
 * (/v1/connectors/*). State is split into the static registry catalog
 * (`available`) and the workspace's configured connectors (`configured`).
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { connectionsApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type { ConnectionsStore, ConnectionsState } from './types';

const initialState: ConnectionsState = {
  available: [],
  configured: [],
  logsByConnector: {},
  isLoading: false,
  connectingType: null,
  syncingIds: {},
  disconnectingIds: {},
  error: null,
};

function errMessage(e: unknown, fallback: string): string {
  return (e as Error)?.message || fallback;
}

export const useConnectionsStore = create<ConnectionsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      fetchAvailable: async (industry) => {
        try {
          const available = await connectionsApi.listAvailable(industry);
          set({ available });
        } catch (e) {
          if (!isSilentError(e)) set({ error: errMessage(e, 'Failed to load connector catalog') });
        }
      },

      fetchConfigured: async (workspaceId) => {
        if (!workspaceId) return;
        try {
          const configured = await connectionsApi.listConfigured(workspaceId);
          set({ configured });
        } catch (e) {
          if (!isSilentError(e)) set({ error: errMessage(e, 'Failed to load connections') });
        }
      },

      refresh: async (workspaceId, industry) => {
        set({ isLoading: true, error: null });
        await Promise.all([
          get().fetchAvailable(industry),
          get().fetchConfigured(workspaceId),
        ]);
        set({ isLoading: false });
      },

      startOAuth: async (connectorType, workspaceId) => {
        set({ connectingType: connectorType, error: null });
        try {
          const url = await connectionsApi.getOAuthAuthorizeUrl(connectorType, workspaceId);
          return url;
        } catch (e) {
          set({ connectingType: null });
          if (!isSilentError(e)) set({ error: errMessage(e, 'Could not start authorization') });
          return null;
        }
      },

      connectApiKey: async (connectorType, workspaceId, apiKey) => {
        set({ connectingType: connectorType, error: null });
        try {
          await connectionsApi.connectApiKey(connectorType, {
            api_key: apiKey,
            workspace_id: workspaceId,
          });
          // Re-fetch to pick up the full row (sync counters etc.).
          await get().fetchConfigured(workspaceId);
          set({ connectingType: null });
          return true;
        } catch (e) {
          set({ connectingType: null });
          if (!isSilentError(e)) set({ error: errMessage(e, 'Connection failed') });
          return false;
        }
      },

      setConnecting: (connectorType) => set({ connectingType: connectorType }),

      sync: async (connectorId) => {
        set((s) => ({ syncingIds: { ...s.syncingIds, [connectorId]: true } }));
        try {
          await connectionsApi.sync(connectorId);
          eventBus.emit('connections:sync_started', { connectionId: connectorId });
        } catch (e) {
          if (!isSilentError(e)) set({ error: errMessage(e, 'Sync failed') });
        } finally {
          set((s) => ({ syncingIds: { ...s.syncingIds, [connectorId]: false } }));
        }
      },

      disconnect: async (connectorId) => {
        if (get().disconnectingIds[connectorId]) return;
        const connection = get().configured.find((c) => c.id === connectorId);
        const provider = connection?.connector_type ?? '';
        set((state) => ({ error: null, disconnectingIds: { ...state.disconnectingIds, [connectorId]: true } }));
        try {
          await connectionsApi.disconnect(connectorId);
          // A pending request must not present a connection as removed. Also
          // ignore a late completion after logout/account reset cleared it.
          if (!get().disconnectingIds[connectorId]) return;
          set((state) => ({ configured: state.configured.filter((item) => item.id !== connectorId) }));
          eventBus.emit('connections:disconnected', { connectionId: connectorId, provider });
        } catch (e) {
          if (get().disconnectingIds[connectorId] && !isSilentError(e)) set({ error: errMessage(e, 'Disconnect failed') });
        } finally {
          set((state) => ({ disconnectingIds: { ...state.disconnectingIds, [connectorId]: false } }));
        }
      },

      fetchLogs: async (connectorId) => {
        try {
          const logs = await connectionsApi.listLogs(connectorId);
          set((s) => ({ logsByConnector: { ...s.logsByConnector, [connectorId]: logs } }));
        } catch (e) {
          // Sync history is non-essential; never surface as a blocking error.
          if (!isSilentError(e)) {
            // rationale: log fetch is best-effort; a failure must not blank the surface
          }
        }
      },

      setError: (error) => set({ error }),
      reset: () => set({ ...initialState }),
    }),
    { name: 'ConnectionsStore' },
  ),
);

// ---------------------------------------------------------------------------
// Selectors — compatibility surface (re-exported by stores/index.ts). Now
// computed over the real `configured` array rather than the old grouping maps.
// ---------------------------------------------------------------------------

export const selectActiveConnections = (state: ConnectionsStore) =>
  state.configured.filter((c) => c.is_active);

export const selectConnectionsByProvider =
  (connectorType: string) => (state: ConnectionsStore) =>
    state.configured.filter((c) => c.connector_type === connectorType);

export const selectConnectionsByCategory =
  (_category: string) => (_state: ConnectionsStore) =>
    // Category is a FE-side presentation concern now (no backend field);
    // retained as a no-op for the re-export surface.
    [] as ConnectionsStore['configured'];

export const selectHasConnection =
  (connectorType: string) => (state: ConnectionsStore) =>
    state.configured.some((c) => c.connector_type === connectorType && c.is_active);

// ---------------------------------------------------------------------------
// Event listeners — reset on workspace switch / logout.
// ---------------------------------------------------------------------------

eventBus.on('workspace:changed', () => {
  useConnectionsStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useConnectionsStore.getState().reset();
});
