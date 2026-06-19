/**
 * Cyrenza Token Exchange Service (client-side)
 *
 * Two-token architecture:
 * 1. Auth0 login → Auth0 access token (managed by the Auth0 SDK server-side)
 * 2. Token exchange → Cyrenza access token (15-min, in memory) + refresh token
 *    (7-day, held in an httpOnly cookie set by our Next route handlers).
 *
 * The refresh token is NEVER visible to browser JS: the exchange/refresh/login
 * routes set it as an httpOnly cookie, and refresh happens by calling
 * /api/auth/refresh (the cookie rides along automatically). This removes the
 * XSS-exfiltration path that localStorage storage created.
 */

import { setAccessToken, getAccessToken, clearTokens, setTenantId, setWorkspaceId } from '@/lib/api/interceptors';

// =============================================================================
// TYPES
// =============================================================================

export interface TokenExchangeResponse {
  access_token: string;
  refresh_token: string | null; // always null client-side now (lives in cookie)
  token_type: string;
  expires_in: number; // seconds (900 = 15 min)
  refresh_expires_in?: number | null;
  user_id: string;
  email: string | null;
  tenant_id: string;
  workspace_id: string | null;
  roles: string[];
  scopes: string[];
  tier: string;
  is_new_user: boolean;
  auth0_user_id: string;
}

export interface RefreshResponse {
  access_token: string;
  expires_in: number;
}

// =============================================================================
// CONSTANTS + IN-MEMORY EXPIRY
// =============================================================================

const REFRESH_BUFFER_MS = 60_000; // Refresh 1 minute before expiry

// Access-token expiry is tracked in memory only (the token itself is in memory).
let tokenExpiryAt: number | null = null;

function setTokenExpiry(expiresIn: number): void {
  tokenExpiryAt = Date.now() + expiresIn * 1000;
}

/** Access-token expiry (ms epoch), or null if there is no active session. */
export function getAccessTokenExpiry(): number | null {
  return tokenExpiryAt;
}

// =============================================================================
// REFRESH TIMER
// =============================================================================

let refreshTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleRefresh(expiresIn: number): void {
  cancelRefresh();
  // Schedule refresh 1 minute before expiry (floor 5s).
  const delayMs = Math.max(expiresIn * 1000 - REFRESH_BUFFER_MS, 5000);
  refreshTimer = setTimeout(async () => {
    try {
      await refreshCyrenzaToken();
    } catch {
      // Refresh failed — dispatch logout event for the auth store to handle.
      clearLocalSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'refresh_failed' } }));
      }
    }
  }, delayMs);
}

function cancelRefresh(): void {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }
}

function clearLocalSession(): void {
  cancelRefresh();
  tokenExpiryAt = null;
  clearTokens(); // clears the in-memory access token + any legacy localStorage keys
}

// =============================================================================
// TOKEN EXCHANGE (Auth0 → Cyrenza)
// =============================================================================

let exchangePromise: Promise<TokenExchangeResponse> | null = null;

/**
 * Exchange the Auth0 session for a Cyrenza access token. The refresh token is
 * set as an httpOnly cookie by the route; we only receive the access token.
 * Single-flight to dedupe concurrent calls.
 */
export async function exchangeTokenForCyrenzaJWT(): Promise<TokenExchangeResponse> {
  if (exchangePromise) return exchangePromise;
  exchangePromise = _doExchange().finally(() => {
    exchangePromise = null;
  });
  return exchangePromise;
}

async function _doExchange(): Promise<TokenExchangeResponse> {
  const response = await fetch('/api/auth/token/exchange', {
    method: 'POST',
    credentials: 'include', // send the Auth0 session cookie; receive the refresh cookie
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Token exchange failed' }));
    const detail = error.detail ? ` — ${error.detail}` : '';
    throw new Error((error.error || 'Token exchange failed') + detail);
  }

  const data: TokenExchangeResponse = await response.json();

  setAccessToken(data.access_token);
  setTokenExpiry(data.expires_in);
  if (data.tenant_id) setTenantId(data.tenant_id);
  if (data.workspace_id) setWorkspaceId(data.workspace_id);
  scheduleRefresh(data.expires_in);

  return data;
}

// =============================================================================
// REFRESH (via httpOnly cookie)
// =============================================================================

let refreshPromise: Promise<RefreshResponse> | null = null;

/**
 * Refresh the Cyrenza access token. Calls our Next route, which reads the
 * httpOnly refresh cookie, asks the backend, rotates the cookie, and returns
 * only the new access token. Single-flight to prevent concurrent refreshes.
 * Throws if there is no valid refresh session.
 */
export async function refreshCyrenzaToken(): Promise<RefreshResponse> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'include', // send the httpOnly refresh cookie
  })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error('Token refresh failed');
      }
      return res.json() as Promise<RefreshResponse>;
    })
    .then((data) => {
      setAccessToken(data.access_token);
      setTokenExpiry(data.expires_in);
      scheduleRefresh(data.expires_in);
      return data;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// =============================================================================
// REVOKE (LOGOUT)
// =============================================================================

/**
 * Logout: revoke server-side (best-effort, with the in-memory access token),
 * clear the httpOnly refresh cookie, and clear local state.
 */
export async function revokeCyrenzaToken(): Promise<void> {
  cancelRefresh();

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // Best-effort backend revoke using the in-memory access token.
  try {
    const accessToken = getAccessToken();
    if (accessToken) {
      await fetch(`${apiUrl}/v1/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ everywhere: false }),
      });
    }
  } catch {
    // Ignore — still clear the cookie + local state below.
  }

  // Clear the httpOnly refresh cookie (JS can't touch it directly).
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
  } catch {
    // Ignore — local cleanup still runs.
  }

  clearLocalSession();
}

// =============================================================================
// SESSION RESTORE (startup)
// =============================================================================

/**
 * Attempt to restore a session on app startup by refreshing via the httpOnly
 * cookie. Resolves with the new access token if a valid refresh session exists,
 * or throws if there is none (clean logged-out state). Replaces the old
 * localStorage-based hasCyrenzaSession()/initializeTokenRefresh() pair.
 */
export async function restoreCyrenzaSession(): Promise<RefreshResponse> {
  return refreshCyrenzaToken();
}
