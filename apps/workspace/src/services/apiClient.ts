/**
 * Cyrenza API Client - Axios + Bearer Token Authentication
 * Migrated from native fetch to Axios for better features:
 * - Automatic JSON parsing
 * - Request/Response interceptors
 * - Better error handling
 * - Request cancellation
 * - Progress tracking
 */

import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.cyrenza.com/api/v1';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  metadata?: {
    page?: number;
    total?: number;
    has_more?: boolean;
  };
}

export interface ApiRequestOptions extends AxiosRequestConfig {
  requireAuth?: boolean;
}

/**
 * Create Axios instance with default configuration
 */
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // ✅ CRITICAL: Required for CORS with credentials
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Client-Version': import.meta.env.VITE_APP_VERSION || '2.1.0',
    'X-Client-Type': 'workspace-app', // Identify client type
  },
});

/**
 * Request Interceptor
 * Adds authentication token and workspace context to all requests
 */
axiosInstance.interceptors.request.use(
  (config) => {
    // Add unique request ID for tracking
    config.headers['X-Request-ID'] = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Add Bearer token authentication from localStorage
    const token = localStorage.getItem('cyrenza_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    // Add workspace context if available
    const workspaceId = localStorage.getItem('currentWorkspaceId');
    if (workspaceId) {
      config.headers['X-Workspace-ID'] = workspaceId;
    }
    
    // Add tenant ID if multi-tenant setup
    const tenantId = localStorage.getItem('currentTenantId');
    if (tenantId) {
      config.headers['X-Tenant-ID'] = tenantId;
    }
    
    // Log requests in development
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
      console.log('[Headers]', config.headers);
      if (config.data) {
        console.log('[Body]', config.data);
      }
    }
    
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles successful responses and errors uniformly
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log responses in development
    if (import.meta.env.DEV) {
      console.log(`[WORKSPACE API] Response ${response.status}:`, response.config.url);
    }
    
    return response;
  },
  (error: AxiosError) => {
    // Enhanced error logging for CORS issues
    if (error.code === 'ERR_NETWORK') {
      console.error('[WORKSPACE API] Network Error - Check CORS configuration');
      console.error('[WORKSPACE API] URL:', `${error.config?.baseURL}${error.config?.url}`);
      console.error('[WORKSPACE API] Verify withCredentials: true is set');
    }
    
    if (error.code === 'ECONNABORTED') {
      console.error('[WORKSPACE API] Timeout - Request took longer than 30 seconds');
    }
    
    // Handle HTTP errors
    if (error.response) {
      console.error(`[WORKSPACE API] Error ${error.response.status}:`, error.response.data);
      console.error('[WORKSPACE API] Request URL:', `${error.config?.baseURL}${error.config?.url}`);
      
      // Handle authentication errors - redirect to login
      if (error.response.status === 401) {
        // Clear auth state
        localStorage.removeItem('cyrenza_token');
        localStorage.removeItem('access_token'); // Also check alternative token key
        localStorage.removeItem('currentWorkspaceId');
        
        // Redirect to login (unless already on login page)
        if (!window.location.pathname.includes('/login')) {
          console.log('[WORKSPACE API] 401 Unauthorized - Redirecting to login');
          window.location.href = '/login';
        }
      }
      
      // Handle forbidden errors
      if (error.response.status === 403) {
        console.error('[WORKSPACE API] 403 Forbidden - Insufficient permissions');
      }
      
      // Handle not found errors
      if (error.response.status === 404) {
        console.error('[WORKSPACE API] 404 Not Found - Resource does not exist');
      }
      
      // Handle rate limiting
      if (error.response.status === 429) {
        console.error('[WORKSPACE API] 429 Rate Limit - Too many requests');
      }
      
      // Handle server errors
      if (error.response.status >= 500) {
        console.error('[WORKSPACE API] Server Error - Please try again later');
      }
    } else if (error.request) {
      // Request made but no response received
      console.error('[WORKSPACE API] No response received:', error.message);
      console.error('[WORKSPACE API] This often indicates CORS issues or network problems');
    } else {
      // Error setting up request
      console.error('[WORKSPACE API] Request setup error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

/**
 * Main API request function
 * Wraps Axios with consistent ApiResponse format
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { requireAuth = false, ...axiosConfig } = options;

  // Check authentication requirement
  if (requireAuth && !localStorage.getItem('cyrenza_token')) {
    throw new Error('Authentication required but no token found');
  }

  try {
    const response = await axiosInstance.request<any>({
      url: endpoint,
      ...axiosConfig,
    });

    // Extract data from response
    const responseData = response.data;

    return {
      success: true,
      data: responseData.data || responseData,
      message: responseData.message,
      metadata: responseData.metadata,
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<any>;
      
      // Handle timeout
      if (axiosError.code === 'ECONNABORTED') {
        throw new Error('Request timeout');
      }
      
      // Return error details from response
      if (axiosError.response?.data) {
        const errorData = axiosError.response.data;
        throw new Error(errorData.detail || errorData.message || `HTTP ${axiosError.response.status}`);
      }
    }
    
    throw error;
  }
}

/**
 * Convenience methods for common HTTP operations
 */
export const api = {
  get: <T = any>(endpoint: string, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, data?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'POST',
      data, // Axios uses 'data' not 'body'
    }),

  put: <T = any>(endpoint: string, data?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PUT',
      data, // Axios uses 'data' not 'body'
    }),

  patch: <T = any>(endpoint: string, data?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PATCH',
      data, // Axios uses 'data' not 'body'
    }),

  delete: <T = any>(endpoint: string, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'DELETE' }),
};

/**
 * Export Axios instance for direct access if needed
 */
export { axiosInstance };

/**
 * Export default for easy import
 */
export default api;
