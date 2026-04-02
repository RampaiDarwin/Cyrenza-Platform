// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Axios Client
// JWT Bearer auth with dev auto-login & token refresh
// ─────────────────────────────────────────────────────────────

import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { API_CONFIG } from '@/config/api';
import type { ApiError } from '@/types/api';

// ── Token management ─────────────────────────────────────────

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

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
  if (token) {
    safeSetItem('admin_access_token', token);
  } else {
    safeRemoveItem('admin_access_token');
  }
}

export function getAccessToken(): string | null {
  if (!accessToken) {
    accessToken = safeGetItem('admin_access_token');
  }
  return accessToken;
}

export function clearTokens(): void {
  accessToken = null;
  safeRemoveItem('admin_access_token');
  safeRemoveItem('admin_refresh_token');
}

// Restore on module init
if (isBrowser && !accessToken) {
  accessToken = safeGetItem('admin_access_token');
}

// ── Dev token ────────────────────────────────────────────────

async function fetchDevToken(): Promise<string> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const res = await fetch(`${apiUrl}/v1/auth/dev-token`, {
    method: 'GET',
  });

  if (!res.ok) throw new Error(`Dev token fetch failed: ${res.status}`);

  const data = await res.json();
  setAccessToken(data.access_token);
  return data.access_token;
}

async function refreshAccessToken(): Promise<string> {
  // In dev, just re-login
  if (process.env.NODE_ENV === 'development') {
    return fetchDevToken();
  }
  throw new Error('Token refresh not available');
}

// ── Create instance ──────────────────────────────────────────

const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ── Request interceptor — inject Bearer token ────────────────

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    let token = getAccessToken();

    // Auto-login in dev if no token
    if (!token && process.env.NODE_ENV === 'development') {
      try {
        token = await fetchDevToken();
      } catch (err) {
        console.warn('[Admin] Dev auto-login failed:', err);
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ── Response interceptor — handle 401 refresh + error normalize

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // 401 — try refresh once
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
          });
        }
        const newToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch {
        clearTokens();
      }
    }

    // Normalize error
    const apiError: ApiError = {
      status: error.response?.status ?? 500,
      code: error.response?.data?.code ?? 'UNKNOWN_ERROR',
      message:
        error.response?.data?.message ??
        error.message ??
        'An unexpected error occurred',
      details: error.response?.data?.details,
    };

    if (process.env.NODE_ENV === 'development') {
      console.error(
        `[API Error] ${apiError.status} ${apiError.code}: ${apiError.message}`,
      );
    }

    return Promise.reject(apiError);
  },
);

export default apiClient;
