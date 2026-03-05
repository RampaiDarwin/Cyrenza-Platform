// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Axios Client
// Centralized HTTP client with API key auth & interceptors
// ─────────────────────────────────────────────────────────────

import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { API_CONFIG } from '@/config/api';
import type { ApiError } from '@/types/api';

// ── Create instance ──────────────────────────────────────────

const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ── Request interceptor — inject API key ─────────────────────

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (API_CONFIG.apiKey) {
      config.headers['X-API-Key'] = API_CONFIG.apiKey;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ── Response interceptor — normalise errors ──────────────────

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiError>) => {
    const apiError: ApiError = {
      status: error.response?.status ?? 500,
      code: error.response?.data?.code ?? 'UNKNOWN_ERROR',
      message:
        error.response?.data?.message ??
        error.message ??
        'An unexpected error occurred',
      details: error.response?.data?.details,
    };

    // Log in development
    if (process.env.NODE_ENV === 'development') {
      console.error(
        `[API Error] ${apiError.status} ${apiError.code}: ${apiError.message}`,
      );
    }

    return Promise.reject(apiError);
  },
);

export default apiClient;
