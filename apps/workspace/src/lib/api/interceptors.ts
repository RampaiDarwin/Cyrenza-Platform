/**
 * Cyrenza API Interceptors
 * 
 * Request/Response interceptors for authentication, error handling, and context injection.
 */

import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiError, AuthError, BackendOfflineError, NetworkError, RateLimitError, ValidationError } from './errors';
import { getApiUrl } from '@/lib/env';

// =============================================================================
// SSR-SAFE STORAGE HELPERS
// =============================================================================

const isBrowser = typeof window !== 'undefined';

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

export function setAccessToken(token: string | null): void {
  accessToken = token;
  if (token) {
    safeSetItem('access_token', token);
  } else {
    safeRemoveItem('access_token');
  }
}

export function getAccessToken(): string | null {
  if (!accessToken) {
    accessToken = safeGetItem('access_token');
  }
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
function restoreFromStorage(): void {
  if (!isBrowser) return;
  if (!accessToken) accessToken = safeGetItem('access_token');
  if (!tenantId) tenantId = safeGetItem('tenant_id');
  if (!workspaceId) workspaceId = safeGetItem('workspace_id');
}
restoreFromStorage();

// =============================================================================
// REFRESH TOKEN LOGIC
// =============================================================================

async function refreshAccessToken(): Promise<string> {
  // Try Cyrenza refresh token first
  try {
    const { refreshCyrenzaToken } = await import('@/lib/auth/tokenExchange');
    const data = await refreshCyrenzaToken();
    return data.access_token;
  } catch {
    // Refresh token unavailable or expired — re-login in dev mode.
    // Dev JWTs have 15-minute TTL; this transparently re-authenticates.
    if (process.env.NODE_ENV === 'development') {
      const apiUrl = getApiUrl();
      const devEmail = process.env.NEXT_PUBLIC_DEV_EMAIL || 'dev@cyrenza.com';
      const devPassword = process.env.NEXT_PUBLIC_DEV_PASSWORD;
      if (!devPassword) throw new Error('Dev credentials not configured');
      const res = await fetch(`${apiUrl}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: devEmail, password: devPassword }),
      });
      if (res.ok) {
        const data = await res.json();
        setAccessToken(data.access_token);
        const user = data.user as Record<string, string> | undefined;
        if (user?.tenant_id) setTenantId(user.tenant_id);
        if (user?.workspace_id) setWorkspaceId(user.workspace_id);
        if (data.refresh_token) {
          safeSetItem('cyrenza_refresh_token', data.refresh_token);
          safeSetItem('cyrenza_token_expiry', String(Date.now() + data.expires_in * 1000));
        }
        return data.access_token;
      }
    }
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
      // Skip auth for public endpoints (login, register, etc.)
      if (config.headers?.['X-Skip-Auth']) {
        delete config.headers['X-Skip-Auth'];
        // Mark on config so the response interceptor skips 401 refresh logic
        (config as InternalAxiosRequestConfig & { _skipAuth?: boolean })._skipAuth = true;
        return config;
      }

      // Add access token
      const token = getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add tenant and workspace context
      const currentTenantId = getTenantId();
      const currentWorkspaceId = getWorkspaceId();
      
      if (currentTenantId) {
        config.headers['X-Tenant-ID'] = currentTenantId;
        config.headers['X-Org-ID'] = currentTenantId;
      }
      if (currentWorkspaceId) {
        config.headers['X-Workspace-ID'] = currentWorkspaceId;
        config.headers['X-Cy-Workspace'] = currentWorkspaceId;
      }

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
      if (status === 403) {
        const detail = (data?.detail as string) || '';
        if (isDev) {
          console.warn('[API] 403 Forbidden:', originalRequest?.url, detail || 'Access forbidden — check dev token permissions');
        }
        throw new AuthError(
          (errorData?.message as string) || detail || 'Access forbidden',
          (errorData?.code as string) || 'AUTH_FORBIDDEN'
        );
      }

      // Handle 404 - Not Found
      if (status === 404) {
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
        let fieldErrors: Record<string, string[]> = (errorData?.details as Record<string, string[]>) || {};
        
        if (Array.isArray(detail)) {
          // FastAPI-style validation errors
          message = detail.map((d: Record<string, unknown>) => String(d.msg || '')).join('; ') || message;
          for (const d of detail as Array<{ loc?: unknown[]; msg?: string }>) {
            const field = (d.loc || []).slice(1).join('.') || '_root';
            if (!fieldErrors[field]) fieldErrors[field] = [];
            fieldErrors[field].push(d.msg || 'Invalid value');
          }
        }

        if (isDev) {
          console.warn('[API] 422 Validation:', originalRequest?.url, message);
        }

        throw new ValidationError(message, fieldErrors);
      }

      // Handle 429 - Rate Limit
      if (status === 429) {
        const retryAfter = error.response.headers['retry-after'];
        throw new RateLimitError(
          (errorData?.message as string) || 'Rate limit exceeded',
          retryAfter ? parseInt(retryAfter, 10) : 60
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
