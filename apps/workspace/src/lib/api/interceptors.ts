/**
 * Cyrenza API Interceptors
 * 
 * Response normalization and request tracing for the authenticated BFF.
 */

import { CanceledError, isCancel, type AxiosInstance, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ApiError, AuthError, BackendOfflineError, NetworkError, RateLimitError, UploadByteBudgetError, UploadLockedError, ValidationError } from './errors';
import { getApiUrl } from '@/lib/env';

const isBrowser = typeof window !== 'undefined';
let auth0ReauthenticationStarted = false;
let pageExiting = false;
if (isBrowser) {
  // Failed reads can cause a final React render before pagehide. Do not let
  // that discarded document start another read while navigation is underway.
  window.addEventListener('beforeunload', () => { pageExiting = true; });
  window.addEventListener('pageshow', () => { pageExiting = false; });
}

function startAuth0Reauthentication(): void {
  if (!isBrowser || auth0ReauthenticationStarted) return;
  auth0ReauthenticationStarted = true;
  const returnTo = `${window.location.origin}/`;
  const logout = new URL('/auth/logout', window.location.origin);
  logout.searchParams.set('returnTo', returnTo);
  window.location.assign(logout.toString());
}

/** Reset process-local response state after logout. */
export function resetApiClientState(): void {
  auth0ReauthenticationStarted = false;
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
      if (pageExiting && ['get', 'head'].includes(config.method?.toLowerCase() || 'get')) {
        throw new CanceledError('Page is leaving', config);
      }
      // Skip auth for public endpoints (login, register, etc.). The client
      // helpers set `_skipAuth` directly on the config — no custom header is
      // ever emitted, so CORS preflight stays clean.
      if ((config as InternalAxiosRequestConfig & { _skipAuth?: boolean })._skipAuth) {
        return config;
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
      // Navigation and revocation deliberately cancel reads. Preserve the
      // cancellation instead of turning it into a network failure/retry.
      if (isCancel(error)) throw error;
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
        const err = new AuthError(message, code, 403);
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
