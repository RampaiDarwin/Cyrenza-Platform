/**
 * Cyrenza API Interceptors
 * 
 * Request/Response interceptors for authentication, error handling, and context injection.
 */

import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiError, AuthError, BackendOfflineError, NetworkError, RateLimitError, ValidationError } from './errors';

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
  safeRemoveItem('access_token');
  safeRemoveItem('refresh_token');
  safeRemoveItem('cyrenza_refresh_token');
  safeRemoveItem('cyrenza_token_expiry');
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

// =============================================================================
// REFRESH TOKEN LOGIC
// =============================================================================

async function refreshAccessToken(): Promise<string> {
  // Use the Cyrenza token exchange service for single-flight refresh
  const { refreshCyrenzaToken } = await import('@/lib/auth/tokenExchange');
  
  try {
    const data = await refreshCyrenzaToken();
    return data.access_token;
  } catch {
    clearTokens();
    throw new AuthError('Token refresh failed', 'AUTH_REFRESH_FAILED');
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
      // Skip auth for public endpoints
      if (config.headers?.['X-Skip-Auth']) {
        delete config.headers['X-Skip-Auth'];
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
      }
      if (currentWorkspaceId) {
        config.headers['X-Workspace-ID'] = currentWorkspaceId;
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

      // Network error - backend not reachable
      if (!error.response) {
        const isBackendDown = error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED';
        const message = isBackendDown 
          ? 'Unable to connect to server. Please check if the backend is running.'
          : (error.message || 'Network error occurred');
        
        // In dev, throw BackendOfflineError. Stores catch it, exit loading
        // state, and must NOT re-throw (guarded by isSilentError).
        if (process.env.NODE_ENV === 'development' && isBackendDown) {
          if (!(globalThis as Record<string, unknown>).__cyrenza_backend_warned) {
            console.warn('[API] Backend not running at', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000', '— suppressing further errors');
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
      if (status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        // In dev mode, don't attempt Auth0 token refresh — just fail cleanly
        if (isDev) {
          throw new BackendOfflineError();
        }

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
          // Refresh failed - dispatch logout event
          clearTokens();
          window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'token_expired' } }));
          throw new AuthError('Session expired', 'AUTH_SESSION_EXPIRED');
        }
      }

      // Handle 403 - Forbidden
      if (status === 403) {
        // In dev mode, 403 usually means DB hasn't provisioned the dev user
        // as a workspace member — suppress to avoid console noise.
        if (isDev) {
          const detail = (data?.detail as string) || '';
          console.warn('[API] 403 in dev mode:', detail || 'Access forbidden');
          throw new BackendOfflineError();
        }
        throw new AuthError(
          (errorData?.message as string) || 'Access forbidden',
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

      // Default error
      throw new ApiError(
        (errorData?.message as string) || 'Request failed',
        (errorData?.code as string) || 'UNKNOWN_ERROR',
        status,
        errorData?.details as Record<string, unknown>
      );
    }
  );
}
