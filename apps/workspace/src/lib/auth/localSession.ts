/**
 * Explicit local-development session support.
 *
 * Auth0 mode does not use this module. It exists only for
 * NEXT_PUBLIC_AUTH_MODE=dev, where the local backend issues Cyrenza tokens.
 */

import {
  clearTokens,
  getAccessToken,
  setAccessToken,
} from '@/lib/api/interceptors';

export interface LocalRefreshResponse {
  access_token: string;
  expires_in: number;
}

const REFRESH_BUFFER_MS = 60_000;

let tokenExpiryAt: number | null = null;
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
let refreshPromise: Promise<LocalRefreshResponse> | null = null;

export function getLocalAccessTokenExpiry(): number | null {
  return tokenExpiryAt;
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
  clearTokens();
}

function scheduleRefresh(expiresIn: number): void {
  cancelRefresh();
  const delayMs = Math.max(expiresIn * 1000 - REFRESH_BUFFER_MS, 5000);
  refreshTimer = setTimeout(async () => {
    try {
      await refreshLocalToken();
    } catch {
      clearLocalSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('auth:logout', {
            detail: { reason: 'refresh_failed' },
          }),
        );
      }
    }
  }, delayMs);
}

export async function refreshLocalToken(): Promise<LocalRefreshResponse> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'include',
  })
    .then(async (response) => {
      if (!response.ok) throw new Error('Local token refresh failed');
      return response.json() as Promise<LocalRefreshResponse>;
    })
    .then((data) => {
      setAccessToken(data.access_token);
      tokenExpiryAt = Date.now() + data.expires_in * 1000;
      scheduleRefresh(data.expires_in);
      return data;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export async function revokeLocalToken(): Promise<void> {
  cancelRefresh();

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  try {
    const accessToken = getAccessToken();
    if (accessToken) {
      await fetch(`${apiUrl}/v1/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ everywhere: false }),
      });
    }
  } catch {
    // Local cleanup must still complete when the backend is unavailable.
  }

  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Local cleanup continues below.
  }

  clearLocalSession();
}

export async function restoreLocalSession(): Promise<LocalRefreshResponse> {
  return refreshLocalToken();
}
