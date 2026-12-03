/**
 * Cyrenza Connectors Store Types
 *
 * Real contract over the live backend (/v1/connectors/*). Connectors pull a
 * firm's data into the Vault + RAG corpus — the moat's ongoing intake.
 */

import type {
  AvailableConnector,
  ConfiguredConnector,
  ConnectorSyncLog,
} from '@/lib/api/connections';

export type { AvailableConnector, ConfiguredConnector, ConnectorSyncLog };

// ---------------------------------------------------------------------------
// Backward-compat aliases — `stores/index.ts` re-exports these names. The
// store surface is now driven by the real backend shapes above; these keep
// any incidental `@/stores` type imports resolving.
// ---------------------------------------------------------------------------
export type Connection = ConfiguredConnector;
export type ConnectionProvider = string;
export type ConnectionStatus = string;
export type ConnectionCategory = string;

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export interface ConnectionsState {
  /** Static registry catalog (connector types the platform supports). */
  available: AvailableConnector[];
  /** Connectors configured for the active workspace. */
  configured: ConfiguredConnector[];
  /** Sync history, keyed by connector id (lazy-loaded). */
  logsByConnector: Record<string, ConnectorSyncLog[]>;
  isLoading: boolean;
  /** connector_type currently mid-OAuth (drives per-card spinner). */
  connectingType: string | null;
  /** connector ids with an in-flight manual sync. */
  syncingIds: Record<string, boolean>;
  disconnectingIds: Record<string, boolean>;
  error: string | null;
}

export interface ConnectionsActions {
  fetchAvailable: (industry?: string) => Promise<void>;
  fetchConfigured: (workspaceId: string) => Promise<void>;
  refresh: (workspaceId: string, industry?: string) => Promise<void>;
  /**
   * Resolve the provider authorization URL for a connector. The caller
   * opens it (popup). Returns null on failure (error set on the store).
   */
  startOAuth: (connectorType: string, workspaceId: string) => Promise<string | null>;
  /** Connect an entitlement/API-key source such as CoStar. */
  connectApiKey: (connectorType: string, workspaceId: string, apiKey: string) => Promise<boolean>;
  setConnecting: (connectorType: string | null) => void;
  sync: (connectorId: string) => Promise<void>;
  disconnect: (connectorId: string) => Promise<void>;
  fetchLogs: (connectorId: string) => Promise<void>;
  setError: (error: string | null) => void;
  reset: () => void;
}

export type ConnectionsStore = ConnectionsState & ConnectionsActions;
