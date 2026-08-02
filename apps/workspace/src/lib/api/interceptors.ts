/**
 * Cyrenza API Interceptors
 * 
 * Request/Response interceptors for authentication, error handling, and context injection.
 */

import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiError, AuthError, BackendOfflineError, NetworkError, RateLimitError, UploadByteBudgetError, UploadLockedError, ValidationError } from './errors';
import { getApiUrl } from '@/lib/env';
import { isAuth0Mode } from '@/lib/auth-mode';

// =============================================================================
// SSR-SAFE STORAGE HELPERS
// =============================================================================

const isBrowser = typeof window !== 'undefined';
let auth0ReauthenticationStarted = false;

function startAuth0Reauthentication(): void {
  if (!isBrowser || auth0ReauthenticationStarted) return;
  auth0ReauthenticationStarted = true;
  const returnTo = `${window.location.origin}/`;
  window.location.assign(`/auth/logout?returnTo=${encodeURIComponent(returnTo)}`);
}

function safeGetItem(key: string): string | null {
  if (!isBrowser) return null;
  return localStorage.getItem(key);
}

function safeSetItem(key: string, value: string): void {
  if (!isBrowser) return;
  localStorage.setItem(key, value);
}

function safeRemoveItem(key: string): void {
  if (!isBrowser) return;
  localStorage.removeItem(key);
}

// =============================================================================
// TOKEN MANAGEMENT
// =============================================================================

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;

/** Wait for any in-flight token refresh to complete before proceeding (e.g. devLogin) */
export async function waitForPendingRefresh(): Promise<void> {
  if (refreshPromise) {
    try { await refreshPromise; } catch { /* ignore — caller handles auth separately */ }
  }
}

export function setAccessToken(token: string | null): void {
  // In-memory ONLY. The short-lived (15-min) access token is never persisted to
  // localStorage — that was an XSS-exfiltration surface. On reload it is
  // silently re-minted from the httpOnly refresh cookie via /api/auth/refresh.
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function clearTokens(): void {
  accessToken = null;
  tenantId = null;
  workspaceId = null;
  safeRemoveItem('access_token');
  safeRemoveItem('refresh_token');
  safeRemoveItem('cyrenza_refresh_token');
  safeRemoveItem('cyrenza_token_expiry');
  safeRemoveItem('tenant_id');
  safeRemoveItem('workspace_id');
}

// =============================================================================
// CONTEXT HEADERS
// =============================================================================

let tenantId: string | null = null;
let workspaceId: string | null = null;

export function setTenantId(id: string | null): void {
  tenantId = id;
  if (id) {
    safeSetItem('tenant_id', id);
  } else {
    safeRemoveItem('tenant_id');
  }
}

export function getTenantId(): string | null {
  if (!tenantId) {
    tenantId = safeGetItem('tenant_id');
  }
  return tenantId;
}

export function setWorkspaceId(id: string | null): void {
  workspaceId = id;
  if (id) {
    safeSetItem('workspace_id', id);
  } else {
    safeRemoveItem('workspace_id');
  }
}

export function getWorkspaceId(): string | null {
  if (!workspaceId) {
    workspaceId = safeGetItem('workspace_id');
  }
  return workspaceId;
}

/**
 * Restore interceptor state from localStorage on module init.
 * Zustand persist rehydrates store state but does NOT re-call
 * setAccessToken / setTenantId / setWorkspaceId, leaving the
 * module-scoped variables null until the next login.
 * This ensures early API calls (before devLogin completes) can
 * still attach the previous session's headers.
 */
/** Re-read auth tokens from localStorage. Called at module load and should be called after Zustand rehydration. */
export function restoreFromStorage(): void {
  if (!isBrowser) return;
  // Access token is intentionally NOT restored — it lives in memory only and is
  // re-minted from the httpOnly refresh cookie in explicit dev-auth mode.
  // Tenant/workspace ids are non-sensitive
  // scoping hints used to populate URL params and request bodies.
  if (!tenantId) tenantId = safeGetItem('tenant_id');
  if (!workspaceId) workspaceId = safeGetItem('workspace_id');
}
restoreFromStorage();

// =============================================================================
// REFRESH TOKEN LOGIC
// =============================================================================

async function refreshAccessToken(): Promise<string> {
  try {
    const { refreshLocalToken } = await import('@/lib/auth/localSession');
    const data = await refreshLocalToken();
    return data.access_token;
  } catch {
    // Refresh failed — propagate so auth store redirects to login.
    // Dev login should happen explicitly from authStore, not silently here.
    throw new Error('Token refresh failed');
  }
}

// =============================================================================
// SETUP INTERCEPTORS
// =============================================================================

export function setupInterceptors(client: AxiosInstance): void {
  // -------------------------------------------------------------------------
  // REQUEST INTERCEPTOR
  // -------------------------------------------------------------------------
  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      // Skip auth for public endpoints (login, register, etc.). The client
      // helpers set `_skipAuth` directly on the config — no custom header is
      // ever emitted, so CORS preflight stays clean.
      if ((config as InternalAxiosRequestConfig & { _skipAuth?: boolean })._skipAuth) {
        return config;
      }

      // Add access token
      const token = getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Tenant and workspace scope — NOT sent as headers.
      // Backend v4 April 2026: confirmed dead weight.
      //   X-Tenant-ID was only read by a dev-mode fallback in
      //     cyrenza/auth/middleware.py::_dev_user (defaults to 'dev-tenant').
      //     Production auth always reads tenant from JWT claims.
      //   X-Workspace-ID was in the CORS allow_headers list but no handler
      //     reads it — workspace scoping always flows through URL path /
      //     query (?workspace_id=) / request body.
      // The get/set helpers for tenant and workspace remain — they're still
      // used to populate URL params and request bodies.

      // Add request ID for tracing
      config.headers['X-Request-ID'] = crypto.randomUUID();

      return config;
    },
    (error) => Promise.reject(error)
  );

  // -------------------------------------------------------------------------
  // RESPONSE INTERCEPTOR
  // -------------------------------------------------------------------------
  client.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // Network error - backend not reachable or request timed out
      if (!error.response) {
        const isTimeout = error.code === 'ECONNABORTED';
        const isBackendDown = error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED';

        if (isTimeout) {
          const timeoutMs = (error.config?.timeout ?? 30000) / 1000;
          console.warn(`[API] Request timed out after ${timeoutMs}s:`, error.config?.url);
          throw new NetworkError(
            `Request timed out after ${timeoutMs}s. The server may be overloaded or unreachable.`,
            'TIMEOUT'
          );
        }

        const message = isBackendDown
          ? 'Unable to connect to server. Please check if the backend is running.'
          : (error.message || 'Network error occurred');

        // In dev, throw BackendOfflineError. Stores catch it, exit loading
        // state, and must NOT re-throw (guarded by isSilentError).
        if (process.env.NODE_ENV === 'development' && isBackendDown) {
          if (!(globalThis as Record<string, unknown>).__cyrenza_backend_warned) {
            console.warn('[API] Backend not running at', getApiUrl(), '— suppressing further errors');
            (globalThis as Record<string, unknown>).__cyrenza_backend_warned = true;
          }
          throw new BackendOfflineError();
        }
        console.warn('[API] Network error:', message);
        throw new NetworkError(message, error.code || 'NETWORK_ERROR');
      }

      const status = error.response.status;
      const data = error.response.data as Record<string, unknown> | undefined;
      const errorData = data?.error as Record<string, unknown> | undefined;

      const isDev = process.env.NODE_ENV === 'development';

      // Handle 401 - Token expired
      // Skip refresh for skipAuth requests (login, register) — a 401 there means
      // bad credentials, not an expired session.
      const wasSkipAuth = (originalRequest as InternalAxiosRequestConfig & { _skipAuth?: boolean })._skipAuth;
      if (status === 401 && !originalRequest._retry && !wasSkipAuth) {
        if (isAuth0Mode) {
          const code = (errorData?.code as string) || 'AUTH0_SESSION_REJECTED';
          if (code === 'AUTH_SESSION_EXPIRED') {
            startAuth0Reauthentication();
          }
          throw new AuthError(
            (errorData?.message as string) ||
              'Your Cyrenza identity or organization access is not active',
            code,
          );
        }
        originalRequest._retry = true;

        try {
          // Prevent multiple refresh calls
          if (!refreshPromise) {
            refreshPromise = refreshAccessToken().finally(() => {
              refreshPromise = null;
            });
          }

          const newToken = await refreshPromise;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return client(originalRequest);
        } catch {
          // Refresh failed — just throw. Do NOT clearTokens() or dispatch
          // auth:logout here. Doing so during devLogin nukes the freshly
          // obtained token when the workspace-list call 401s.
          // The auth store's logout() handles session termination explicitly.
          throw new AuthError('Session expired', 'AUTH_SESSION_EXPIRED');
        }
      }

      // Handle 403 - Forbidden
      // Parse the workspace role-gap detail body (backend Phase 11+) so we can
      // surface "you need editor access (you have viewer)" instead of a flat
      // "Access forbidden". Falls through to the generic message if absent.
      if (status === 403) {
        const detail = (data?.detail as string) || '';
        if (isDev) {
          console.warn('[API] 403 Forbidden:', originalRequest?.url, detail || 'Access forbidden — check dev token permissions');
        }
        const ROLE_GAP_RE = /have ['"](\w+)['"],\s*need ['"](\w+)['"]/i;
        const match = detail.match(ROLE_GAP_RE);
        const code = match
          ? 'WORKSPACE_ROLE_INSUFFICIENT'
          : ((errorData?.code as string) || 'AUTH_FORBIDDEN');
        const message = match
          ? `You need ${match[2]} access on this workspace (you have ${match[1]}).`
          : ((errorData?.message as string) || detail || 'Access forbidden');
        const err = new AuthError(message, code);
        if (match) {
          (err as AuthError & { roleGap?: { have: string; need: string } }).roleGap = {
            have: match[1],
            need: match[2],
          };
        }
        throw err;
      }

      // Handle 404 - Not Found
      // Workspace endpoints intentionally return 404 for both "not found" and
      // "exists but in another tenant" (existence-probing defense). Map those
      // to a distinct WORKSPACE_NO_ACCESS code so callers can render a better
      // "you don't have access" UX rather than "workspace deleted".
      if (status === 404) {
        const url = originalRequest?.url || '';
        if (/\/workspaces\/[^/]+/.test(url)) {
          throw new ApiError(
            "You don't have access to this workspace.",
            'WORKSPACE_NO_ACCESS',
            404
          );
        }
        throw new ApiError(
          (errorData?.message as string) || 'Resource not found',
          (errorData?.code as string) || 'NOT_FOUND',
          404
        );
      }

      // Handle 422 - Validation Error
      if (status === 422) {
        // FastAPI returns { detail: [{ loc, msg, type }] } — normalize it
        const detail = data?.detail;
        let message = (errorData?.message as string) || 'Validation error';
        const fieldErrors: Record<string, string[]> = (errorData?.details as Record<string, string[]>) || {};

        if (Array.isArray(detail)) {
          // FastAPI-style validation errors
          message = detail.map((d: Record<string, unknown>) => String(d.msg || '')).join('; ') || message;
          for (const d of detail as Array<{ loc?: unknown[]; msg?: string }>) {
            const field = (d.loc || []).slice(1).join('.') || '_root';
            if (!fieldErrors[field]) fieldErrors[field] = [];
            fieldErrors[field].push(d.msg || 'Invalid value');
          }
        } else if (detail && typeof detail === 'object') {
          // Domain-specific 422 envelope (e.g. catalog-run validation:
          // `{ error: "invalid_run_inputs", missing, type_errors, unknown_keys }`).
          // Surface the `error` slug as the message; the raw body is preserved
          // on ValidationError.rawDetail for the caller to inspect per-field.
          const obj = detail as Record<string, unknown>;
          if (typeof obj.error === 'string') {
            message = obj.error;
          } else if (typeof obj.message === 'string') {
            message = obj.message;
          }
        }

        if (isDev) {
          console.warn('[API] 422 Validation:', originalRequest?.url, message);
        }

        throw new ValidationError(message, fieldErrors, detail);
      }

      // Handle 423 - Upload Locked (GDPR purge in flight)
      // v4 April 2026 Vault remediation tranche 1
      if (status === 423) {
        const retryAfter = error.response.headers['retry-after'];
        const detail = (data?.detail as string) || (errorData?.message as string);
        throw new UploadLockedError(
          detail || 'Account data purge in progress; uploads are temporarily blocked.',
          retryAfter ? parseInt(retryAfter, 10) : 60,
        );
      }

      // Handle 429 - Rate Limit
      //
      // v4 April 2026 Vault remediation tranche 5 — the new byte-budget 429
      // wraps a structured `detail` object carrying `axis`, `cap_bytes`,
      // `used_bytes`, etc. Detect that shape first and throw the typed
      // UploadByteBudgetError so the upload UI can render axis-aware copy
      // ("you" vs "your team"). Non-budget 429s (concurrent semaphore, chat
      // rate limit) continue to throw the classic RateLimitError.
      if (status === 429) {
        const retryAfter = error.response.headers['retry-after'];
        const retryAfterSec = retryAfter ? parseInt(retryAfter, 10) : 60;
        const rawDetail = data?.detail;

        if (
          rawDetail &&
          typeof rawDetail === 'object' &&
          typeof (rawDetail as Record<string, unknown>).axis === 'string'
        ) {
          const d = rawDetail as Record<string, unknown>;
          const humanMessage =
            (typeof d.detail === 'string' ? (d.detail as string) : undefined) ||
            (errorData?.message as string) ||
            'Upload byte-budget exceeded';
          throw new UploadByteBudgetError(
            humanMessage,
            {
              axis: d.axis as 'user' | 'tenant',
              requested_bytes: Number(d.requested_bytes) || 0,
              used_bytes: Number(d.used_bytes) || 0,
              cap_bytes: Number(d.cap_bytes) || 0,
              window_seconds: Number(d.window_seconds) || retryAfterSec,
            },
            retryAfterSec,
          );
        }

        throw new RateLimitError(
          (errorData?.message as string) ||
            (typeof rawDetail === 'string' ? (rawDetail as string) : 'Rate limit exceeded'),
          retryAfterSec,
        );
      }

      // Handle 5xx - Server Error
      if (status >= 500) {
        throw new ApiError(
          (errorData?.message as string) || 'Server error occurred',
          (errorData?.code as string) || 'SERVER_ERROR',
          status
        );
      }

      // Default error (generic 4xx, or non-standard error shape)
      // Try to surface the most useful message we can find instead of a vague "Request failed".
      const fallbackMessage =
        (errorData?.message as string) ||
        (data?.detail as string) ||
        (data?.message as string) ||
        'Request failed';

      throw new ApiError(
        fallbackMessage,
        (errorData?.code as string) || 'UNKNOWN_ERROR',
        status,
        (errorData?.details as Record<string, unknown>) ?? (data?.detail as Record<string, unknown>)
      );
    }
  );
}
