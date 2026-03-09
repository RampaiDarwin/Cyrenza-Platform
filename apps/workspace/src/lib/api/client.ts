/**
 * Cyrenza API Client
 * 
 * Core HTTP client with request helpers, deduplication, and file handling.
 */

import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { setupInterceptors } from './interceptors';

// =============================================================================
// CONFIGURATION
// =============================================================================

/**
 * Get API URL from environment
 */
const getApiUrl = (): string => {
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
};

const API_BASE_URL = getApiUrl();
const API_VERSION = '/v1';
const DEFAULT_TIMEOUT = 30000; // 30 seconds

export interface ClientConfig {
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, string>;
}

// =============================================================================
// CREATE CLIENT
// =============================================================================

function createApiClient(config: ClientConfig = {}): AxiosInstance {
  const client = axios.create({
    baseURL: `${config.baseURL || API_BASE_URL}${API_VERSION}`,
    timeout: config.timeout || DEFAULT_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
      ...config.headers,
    },
    withCredentials: true, // Include cookies for refresh token
  });

  // Setup interceptors for auth, error handling, retry
  setupInterceptors(client);

  return client;
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

export const apiClient = createApiClient();

// =============================================================================
// REQUEST HELPERS
// =============================================================================

export interface RequestOptions extends Omit<AxiosRequestConfig, 'url' | 'method' | 'data'> {
  skipAuth?: boolean;
  skipRetry?: boolean;
  dedupe?: boolean;
  dedupeKey?: string;
}

// Track in-flight requests for deduplication
const inflightRequests = new Map<string, Promise<unknown>>();

/**
 * Make a GET request
 */
export async function get<T>(
  url: string,
  params?: Record<string, unknown>,
  options: RequestOptions = {}
): Promise<T> {
  const config: AxiosRequestConfig = {
    ...options,
    params,
  };

  // Add skip auth header if needed
  if (options.skipAuth) {
    config.headers = { ...config.headers, 'X-Skip-Auth': 'true' };
  }

  // Deduplication
  if (options.dedupe !== false) {
    const key = options.dedupeKey || `GET:${url}:${JSON.stringify(params)}`;
    const existing = inflightRequests.get(key);
    if (existing) {
      return existing as Promise<T>;
    }

    const promise = apiClient.get<T>(url, config).then(res => {
      inflightRequests.delete(key);
      return res.data;
    }).catch(err => {
      inflightRequests.delete(key);
      throw err;
    });

    inflightRequests.set(key, promise);
    return promise;
  }

  const response = await apiClient.get<T>(url, config);
  return response.data;
}

/**
 * Make a POST request
 */
export async function post<T>(
  url: string,
  data?: unknown,
  options: RequestOptions = {}
): Promise<T> {
  const config: AxiosRequestConfig = { ...options };
  
  if (options.skipAuth) {
    config.headers = { ...config.headers, 'X-Skip-Auth': 'true' };
  }

  const response = await apiClient.post<T>(url, data, config);
  return response.data;
}

/**
 * Make a PUT request
 */
export async function put<T>(
  url: string,
  data?: unknown,
  options: RequestOptions = {}
): Promise<T> {
  const config: AxiosRequestConfig = { ...options };
  
  if (options.skipAuth) {
    config.headers = { ...config.headers, 'X-Skip-Auth': 'true' };
  }

  const response = await apiClient.put<T>(url, data, config);
  return response.data;
}

/**
 * Make a PATCH request
 */
export async function patch<T>(
  url: string,
  data?: unknown,
  options: RequestOptions = {}
): Promise<T> {
  const config: AxiosRequestConfig = { ...options };
  
  if (options.skipAuth) {
    config.headers = { ...config.headers, 'X-Skip-Auth': 'true' };
  }

  const response = await apiClient.patch<T>(url, data, config);
  return response.data;
}

/**
 * Make a DELETE request
 */
export async function del<T = void>(
  url: string,
  options: RequestOptions = {}
): Promise<T> {
  const config: AxiosRequestConfig = { ...options };
  
  if (options.skipAuth) {
    config.headers = { ...config.headers, 'X-Skip-Auth': 'true' };
  }

  const response = await apiClient.delete<T>(url, config);
  return response.data;
}

/**
 * Upload file with multipart/form-data
 *
 * NOTE: Do NOT set Content-Type manually – Axios auto-detects FormData
 * and adds the correct multipart boundary. Overriding it strips the
 * boundary, which causes the server to reject the request.
 */
export async function upload<T>(
  url: string,
  formData: FormData,
  onProgress?: (progress: number) => void,
  options: RequestOptions = {}
): Promise<T> {
  const { headers: optHeaders, ...restOptions } = options;
  const headers = { ...optHeaders } as Record<string, string>;
  // Remove any JSON default; let Axios set multipart/form-data with boundary
  delete headers['Content-Type'];

  const response = await apiClient.post<T>(url, formData, {
    ...restOptions,
    headers,
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    },
  });
  return response.data;
}

/**
 * Download file as blob
 */
export async function download(
  url: string,
  options: RequestOptions = {}
): Promise<Blob> {
  const response = await apiClient.get(url, {
    ...options,
    responseType: 'blob',
  });
  return response.data;
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get the base API URL
 */
export function getApiBaseUrl(): string {
  return `${API_BASE_URL}${API_VERSION}`;
}

/**
 * Clear all in-flight request cache
 */
export function clearInflightRequests(): void {
  inflightRequests.clear();
}

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  get,
  post,
  put,
  patch,
  delete: del,
  upload,
  download,
  client: apiClient,
  getApiBaseUrl,
  clearInflightRequests,
};
