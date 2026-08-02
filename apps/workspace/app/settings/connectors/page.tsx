'use client';

/**
 * OAuth return landing for connector authorization.
 *
 * The backend OAuth callback (/v1/connectors/oauth/callback) redirects here
 * with ?connected=<type> on success (or ?error=<msg>). Two paths:
 *  - Popup (the normal flow): postMessage the result to the opener — the
 *    Connections surface refreshes its configured list — then close.
 *  - Full-page fallback (popup blocked): show a brief confirmation and
 *    redirect back into the workspace.
 *
 * Parses window.location.search directly (client-only) to avoid the
 * useSearchParams Suspense/prerender requirement.
 */

import { useEffect, useState } from 'react';

export default function ConnectorOAuthReturn() {
  const [connected, setConnected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPopup, setIsPopup] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connectedType = params.get('connected');
    const errMsg = params.get('error');
    setConnected(connectedType);
    setError(errMsg);

    const opener = window.opener as Window | null;
    if (opener && !opener.closed) {
      try {
        if (connectedType) {
          opener.postMessage(
            { type: 'cyrenza:connector_connected', connectorType: connectedType },
            window.location.origin,
          );
        } else if (errMsg) {
          opener.postMessage(
            { type: 'cyrenza:connector_error', error: errMsg },
            window.location.origin,
          );
        }
      } catch {
        // cross-origin opener is fine to ignore — fall through to close.
      }
      window.close();
      return;
    }

    // Full-page fallback — confirm, then return to the workspace.
    setIsPopup(false);
    const t = window.setTimeout(() => {
      window.location.href = '/workspace';
    }, 2200);
    return () => window.clearTimeout(t);
  }, []);

  // Popups close immediately; this view only renders in the fallback path.
  if (isPopup) return null;

  return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="text-center px-6">
        <p className="text-base font-normal tracking-[-0.025em] text-foreground mb-2">
          {error
            ? 'Connection could not be completed.'
            : connected
              ? `${connected} connected.`
              : 'Finishing connection…'}
        </p>
        <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Returning to your workspace…
        </p>
      </div>
    </div>
  );
}
