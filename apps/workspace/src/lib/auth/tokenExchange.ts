/**
 * Cyrenza Token Exchange Service
 * 
 * Handles the two-token architecture:
 * 1. Auth0 login → Auth0 access token (managed by Auth0 SDK server-side)
 * 2. Token exchange → Cyrenza JWT (used for all client-side API calls)
 * 
 * The Cyrenza JWT has a 15-minute TTL with a 7-day refresh token.
 */

import { setAccessToken, clearTokens, setTenantId, setWorkspaceId } from '@/lib/api/interceptors';

// =============================================================================
// TYPES
// =============================================================================

export interface TokenExchangeResponse {
  access_token: string;
  refresh_token: string | null;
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
  refresh_token?: string; // rotated if backend sends a new one
  expires_in: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const REFRESH_TOKEN_KEY = 'cyrenza_refresh_token';
const TOKEN_EXPIRY_KEY = 'cyrenza_token_expiry';
const REFRESH_BUFFER_MS = 60_000; // Refresh 1 minute before expiry

// =============================================================================
// STORAGE HELPERS
// =============================================================================

function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setRefreshToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

function setTokenExpiry(expiresIn: number): void {
  if (typeof window === 'undefined') return;
  const expiresAt = Date.now() + expiresIn * 1000;
  localStorage.setItem(TOKEN_EXPIRY_KEY, expiresAt.toString());
}

function getTokenExpiry(): number | null {
  if (typeof window === 'undefined') return null;
  const val = localStorage.getItem(TOKEN_EXPIRY_KEY);
  return val ? parseInt(val, 10) : null;
}

function clearAllTokens(): void {
  clearTokens(); // clears access_token from interceptors + localStorage
  if (typeof window === 'undefined') return;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(TOKEN_EXPIRY_KEY);
}

// =============================================================================
// REFRESH TIMER
// =============================================================================

let refreshTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleRefresh(expiresIn: number): void {
  cancelRefresh();
  
  // Schedule refresh 1 minute before expiry
  const delayMs = Math.max((expiresIn * 1000) - REFRESH_BUFFER_MS, 5000);
  
  refreshTimer = setTimeout(async () => {
    try {
      await refreshCyrenzaToken();
    } catch {
      // Refresh failed — dispatch logout event
      clearAllTokens();
      window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'refresh_failed' } }));
    }
  }, delayMs);
}

function cancelRefresh(): void {
  if (refreshTimer) {
    clearTimeout(refreshTimer);
    refreshTimer = null;
  }
}

// =============================================================================
// TOKEN EXCHANGE
// =============================================================================

/**
 * Single-flight guard for token exchange — prevents concurrent/rapid duplicate calls.
 */
let exchangePromise: Promise<TokenExchangeResponse> | null = null;

/**
 * Exchange Auth0 session for Cyrenza JWT.
 * Called via our server-side API route which has access to the Auth0 session.
 * Uses single-flight pattern to prevent duplicate concurrent calls.
 */
export async function exchangeTokenForCyrenzaJWT(): Promise<TokenExchangeResponse> {
  // Single-flight: reuse in-progress exchange
  if (exchangePromise) {
    return exchangePromise;
  }

  exchangePromise = _doExchange().finally(() => {
    exchangePromise = null;
  });

  return exchangePromise;
}

async function _doExchange(): Promise<TokenExchangeResponse> {
  // Call our Next.js API route that performs the exchange server-side
  const response = await fetch('/api/auth/token/exchange', {
    method: 'POST',
    credentials: 'include', // include Auth0 session cookie
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Token exchange failed' }));
    const detail = error.detail ? ` — ${error.detail}` : '';
    throw new Error((error.error || 'Token exchange failed') + detail);
  }

  const data: TokenExchangeResponse = await response.json();

  // Store Cyrenza JWT
  setAccessToken(data.access_token);
  if (data.refresh_token) {
    setRefreshToken(data.refresh_token);
  }
  setTokenExpiry(data.expires_in);

  // Set context headers
  if (data.tenant_id) {
    setTenantId(data.tenant_id);
  }
  if (data.workspace_id) {
    setWorkspaceId(data.workspace_id);
  }

  // Schedule auto-refresh
  scheduleRefresh(data.expires_in);

  return data;
}

// =============================================================================
// REFRESH
// =============================================================================

let refreshPromise: Promise<RefreshResponse> | null = null;

/**
 * Refresh the Cyrenza JWT using the stored refresh token.
 * Uses single-flight pattern to prevent concurrent refreshes.
 */
export async function refreshCyrenzaToken(): Promise<RefreshResponse> {
  // Single-flight: reuse in-progress refresh
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  refreshPromise = fetch(`${apiUrl}/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error('Token refresh failed');
      }
      return res.json() as Promise<RefreshResponse>;
    })
    .then((data) => {
      // Update stored tokens
      setAccessToken(data.access_token);
      setTokenExpiry(data.expires_in);

      // Rotate refresh token if backend sends a new one
      if (data.refresh_token) {
        setRefreshToken(data.refresh_token);
      }

      // Schedule next refresh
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
 * Logout from the Cyrenza backend and clear all stored tokens.
 * Backend endpoint: POST /v1/auth/logout { everywhere?: boolean }
 * Requires Authorization header (Cyrenza JWT).
 */
export async function revokeCyrenzaToken(): Promise<void> {
  cancelRefresh();

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  // Best-effort backend logout — don't block local cleanup on failure
  try {
    // Import the current access token from localStorage
    const accessToken = typeof window !== 'undefined' 
      ? localStorage.getItem('access_token') 
      : null;

    if (accessToken) {
      await fetch(`${apiUrl}/v1/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ everywhere: false }),
      });
    }
  } catch {
    // Ignore logout errors — still proceed with local cleanup
  }

  clearAllTokens();
}

// =============================================================================
// INITIALIZATION
// =============================================================================

/**
 * Check if we have a valid Cyrenza JWT and restart the refresh timer.
 * Called on app startup to restore session.
 */
export function initializeTokenRefresh(): boolean {
  const expiry = getTokenExpiry();
  const refreshToken = getRefreshToken();

  if (!expiry || !refreshToken) {
    return false;
  }

  const now = Date.now();
  const remainingMs = expiry - now;

  if (remainingMs <= 0) {
    // Token expired — try to refresh immediately
    refreshCyrenzaToken().catch(() => {
      clearAllTokens();
      window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'token_expired' } }));
    });
    return true; // Optimistically return true, refresh is in progress
  }

  // Token still valid — schedule refresh
  const remainingSeconds = Math.floor(remainingMs / 1000);
  scheduleRefresh(remainingSeconds);
  return true;
}

/**
 * Check if we currently have what looks like a valid or refreshable session.
 * Returns true if:
 * - Access token exists and hasn't expired, OR
 * - Access token is expired but refresh token exists (can be refreshed)
 */
export function hasCyrenzaSession(): boolean {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  
  // Has refresh token — session is restorable even if access token expired
  return true;
}
