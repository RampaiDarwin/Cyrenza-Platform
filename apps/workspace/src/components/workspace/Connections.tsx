import { useState, useEffect, useMemo, useCallback } from 'react';
import { useConnectionsStore, useAuthStore } from '@/stores';
import type { AvailableConnector, ConfiguredConnector } from '@/stores/connections/types';
import { SearchField } from '@/components/ui/forms/search-field';
import { Input } from '@/components/ui/primitives/input';

/**
 * Connections — connect where the firm's work lives.
 *
 * Drives off the live backend (/v1/connectors/*). Connectors pull a firm's
 * email / files / chat / domain data into the Vault + RAG corpus — the moat's
 * ongoing intake. The card grid is the real registry catalog; each card
 * overlays the workspace's configured status (connected, last sync) with
 * connect / sync / disconnect actions.
 */

// FE-side presentation per connector_type (the backend catalog carries no
// icon/description/category — those are a frontend concern).
interface Presentation {
  logo?: string;
  displayName?: string;
  category: string;
  description: string;
}

const PRESENTATION: Record<string, Presentation> = {
  gmail: { logo: '/Logos/gmail.svg', displayName: 'Gmail', category: 'Email', description: 'Import emails and attachments as Deal or firm evidence.' },
  outlook: { logo: '/Logos/microsoft-outlook.svg', displayName: 'Outlook', category: 'Email', description: 'Import emails and attachments as Deal or firm evidence.' },
  google_drive: { logo: '/Logos/drive.svg', displayName: 'Google Drive', category: 'Files', description: 'Import files and folders as Deal or firm evidence.' },
  onedrive: { logo: '/Logos/microsoft-onedrive.svg', displayName: 'OneDrive', category: 'Files', description: 'Import files and folders as Deal or firm evidence.' },
  costar: { category: 'CRE data', description: 'Import entitled property and market evidence from CoStar.' },
};

const CATEGORY_BADGE: Record<string, string> = {
  Email: 'bg-purple-100 text-purple-700',
  Files: 'bg-teal-100 text-teal-700',
  'CRE data': 'bg-blue-100 text-blue-700',
};

function relativeTime(iso?: string | null): string {
  if (!iso) return 'never';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return 'never';
  const diff = Date.now() - then;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function ConnectorIcon({ logo, name }: { logo?: string; name: string }) {
  const [broken, setBroken] = useState(false);
  if (logo && !broken) {
    return (
      <img
        src={logo}
        alt={`${name} logo`}
        className="w-8 h-8 object-contain"
        onError={() => setBroken(true)}
      />
    );
  }
  // Letter-avatar fallback for connectors without a bundled logo.
  return (
    <div className="w-8 h-8 flex items-center justify-center bg-muted text-foreground text-sm font-normal tracking-[-0.025em]">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

export function Connections() {
  const [searchQuery, setSearchQuery] = useState('');
  const [apiKeyFor, setApiKeyFor] = useState<string | null>(null);
  const [apiKeyValue, setApiKeyValue] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const workspaceId = useAuthStore((s) => s.currentWorkspaceId);

  const available = useConnectionsStore((s) => s.available);
  const configured = useConnectionsStore((s) => s.configured);
  const connectingType = useConnectionsStore((s) => s.connectingType);
  const syncingIds = useConnectionsStore((s) => s.syncingIds);
  const storeError = useConnectionsStore((s) => s.error);
  const refresh = useConnectionsStore((s) => s.refresh);
  const fetchAvailable = useConnectionsStore((s) => s.fetchAvailable);
  const fetchConfigured = useConnectionsStore((s) => s.fetchConfigured);
  const startOAuth = useConnectionsStore((s) => s.startOAuth);
  const connectApiKey = useConnectionsStore((s) => s.connectApiKey);
  const setConnecting = useConnectionsStore((s) => s.setConnecting);
  const syncConnector = useConnectionsStore((s) => s.sync);
  const disconnect = useConnectionsStore((s) => s.disconnect);
  const disconnectingIds = useConnectionsStore((s) => s.disconnectingIds);

  // Initial load: catalog + this workspace's configured connectors.
  useEffect(() => {
    if (workspaceId) void refresh(workspaceId);
    else void fetchAvailable();
  }, [workspaceId, refresh, fetchAvailable]);

  // Complete the backend OAuth callback on this durable product route. A
  // popup reports the result to its opener and closes; a full-page fallback
  // remains in Connections and removes the one-time callback parameters.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connectedType = params.get('connected');
    const errorMessage = params.get('error');
    if (!connectedType && !errorMessage) return;

    const message = connectedType
      ? { type: 'cyrenza:connector_connected', connectorType: connectedType }
      : { type: 'cyrenza:connector_error', error: errorMessage };
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage(message, window.location.origin);
      window.close();
      return;
    }

    if (errorMessage) setLocalError(errorMessage);
    if (connectedType && workspaceId) void fetchConfigured(workspaceId);
    window.history.replaceState(window.history.state, '', '/settings/connectors');
  }, [fetchConfigured, workspaceId]);

  // OAuth popup → /settings/connectors postMessages back on success.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; error?: string } | null;
      if (data?.type === 'cyrenza:connector_connected') {
        setConnecting(null);
        if (workspaceId) void fetchConfigured(workspaceId);
      } else if (data?.type === 'cyrenza:connector_error') {
        setConnecting(null);
        setLocalError(data.error || 'Source authorization could not be completed.');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [workspaceId, fetchConfigured, setConnecting]);

  // Configured connector keyed by type (active ones win).
  const configuredByType = useMemo(() => {
    const map = new Map<string, ConfiguredConnector>();
    for (const c of configured) {
      const existing = map.get(c.connector_type);
      if (!existing || (c.is_active && !existing.is_active)) map.set(c.connector_type, c);
    }
    return map;
  }, [configured]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return available;
    return available.filter((c) => {
      const pres = PRESENTATION[c.connector_type];
      return (
        (pres?.displayName ?? c.display_name).toLowerCase().includes(q) ||
        c.connector_type.includes(q) ||
        (pres?.description.toLowerCase().includes(q) ?? false) ||
        (pres?.category.toLowerCase().includes(q) ?? false)
      );
    });
  }, [available, searchQuery]);

  const handleOAuth = useCallback(
    async (connectorType: string) => {
      setLocalError(null);
      if (!workspaceId) {
        setLocalError('Your account is not ready to connect a source. Reload the page to try again.');
        return;
      }
      const url = await startOAuth(connectorType, workspaceId);
      if (!url) return; // error surfaced via store
      const popup = window.open(url, 'cyrenza-oauth', 'width=560,height=720,menubar=no,toolbar=no');
      if (!popup) {
        // Popup blocked — fall back to a full-page redirect.
        window.location.href = url;
        return;
      }
      const timer = window.setInterval(() => {
        if (popup.closed) {
          window.clearInterval(timer);
          setConnecting(null);
          if (workspaceId) void fetchConfigured(workspaceId);
        }
      }, 800);
    },
    [workspaceId, startOAuth, setConnecting, fetchConfigured],
  );

  const handleApiKeySubmit = useCallback(
    async (connectorType: string) => {
      setLocalError(null);
      if (!workspaceId) {
        setLocalError('Your account is not ready to connect a source. Reload the page to try again.');
        return;
      }
      if (!apiKeyValue.trim()) return;
      const ok = await connectApiKey(connectorType, workspaceId, apiKeyValue.trim());
      if (ok) {
        setApiKeyFor(null);
        setApiKeyValue('');
      }
    },
    [workspaceId, apiKeyValue, connectApiKey],
  );

  const error = localError || storeError;

  return (
    <div className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-6 py-10 md:px-8">
        {/* Framing — the moat intake angle. */}
        <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground mb-6">
          Connect sources, then select what to import as Deal or firm evidence.
        </p>

        {error && (
          <div className="mb-4 px-3 py-2 border border-border bg-muted text-sm font-normal tracking-[-0.025em] text-foreground">
            {error}
          </div>
        )}

        {/* Search */}
        <div className="mb-6 max-w-sm">
          <SearchField
            placeholder="Find a source…"
            aria-label="Find a connected source"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>

        {/* Grid */}
        <div className="grid md:grid-cols-3 gap-1">
          {filtered.map((c: AvailableConnector) => {
            const pres = PRESENTATION[c.connector_type] ?? { category: 'Other', description: '' };
            const conn = configuredByType.get(c.connector_type);
            const isConnected = !!conn?.is_active;
            const isConnecting = connectingType === c.connector_type;
            const isSyncing = conn ? !!syncingIds[conn.id] : false;
            const showApiKey = apiKeyFor === c.connector_type;
            const displayName = pres.displayName ?? c.display_name;

            return (
              <div
                key={c.connector_type}
                className="relative min-h-48 border border-border/40 bg-card p-4 flex flex-col group"
              >
                {/* Logo + primary action */}
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                    <ConnectorIcon logo={pres.logo} name={displayName} />
                  </div>

                  {isConnected ? (
                    <button
                      type="button"
                      disabled={Boolean(conn && disconnectingIds[conn.id])}
                      onClick={() => conn && disconnect(conn.id)}
                      className="ui-control-copy px-2 py-1    transition-colors border bg-muted text-foreground border-border hover:bg-accent"
                    >
                      {conn && disconnectingIds[conn.id] ? 'Disconnecting…' : 'Disconnect'}
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        c.auth_method === 'oauth2'
                          ? handleOAuth(c.connector_type)
                          : (setApiKeyFor(showApiKey ? null : c.connector_type), setApiKeyValue(''))
                      }
                      disabled={isConnecting}
                      className="ui-control-copy px-2 py-1    transition-colors border bg-accent text-foreground border-border hover:bg-muted disabled:opacity-50"
                    >
                      {isConnecting ? 'Connecting…' : 'Connect'}
                    </button>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="heading-quaternary text-left text-foreground">{displayName}</h3>
                    {isConnected && <span className="text-caption text-green-600">●</span>}
                  </div>
                  <p className="text-body-small text-left line-clamp-2 text-muted-foreground">
                    {pres.description}
                  </p>

                  {/* Entitlement/API-key inline form (for example CoStar). */}
                  {showApiKey && !isConnected && (
                    <div className="mt-3 flex items-center gap-1">
                      <Input
                        type="password"
                        aria-label={`${displayName} API key`}
                        autoFocus
                        value={apiKeyValue}
                        onChange={(e) => setApiKeyValue(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') void handleApiKeySubmit(c.connector_type); }}
                        placeholder="Paste API key"
                        className="min-w-0 flex-1"
                      />
                      <button
                        onClick={() => handleApiKeySubmit(c.connector_type)}
                        disabled={isConnecting || !apiKeyValue.trim()}
                        className="ui-control-copy px-2 py-1    border bg-accent text-foreground border-border hover:bg-muted disabled:opacity-50"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer: category + connected status / sync */}
                <div className="mt-auto pt-3 border-t border-border flex items-center justify-between">
                  <span className={`text-caption px-2 py-0.5 font-normal tracking-[-0.025em] ${CATEGORY_BADGE[pres.category] ?? 'bg-muted text-muted-foreground'}`}>
                    {pres.category}
                  </span>
                  {isConnected && conn && (
                    <div className="flex items-center gap-2">
                      <span className="text-caption text-muted-foreground">
                        Imported {relativeTime(conn.last_sync_at)}
                      </span>
                      <button
                        onClick={() => syncConnector(conn.id)}
                        disabled={isSyncing}
                        className="ui-control-copy text-caption   text-foreground hover:underline disabled:opacity-50"
                      >
                        {isSyncing ? 'Importing…' : 'Import now'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-sm font-normal tracking-[-0.025em]">
              {available.length === 0 ? 'Loading sources…' : 'No sources match your search.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
