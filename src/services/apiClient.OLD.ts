/**
 * Cyrenza API Client - Cookie-Based Authentication
 * Updated to work with backend httpOnly cookies
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.cyrenza.com';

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

export interface ApiRequestOptions extends RequestInit {
  requireAuth?: boolean;
  timeout?: number;
}

/**
 * Main API request function
 * Uses native fetch with cookies (NOT axios with localStorage)
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { requireAuth = false, timeout = 30000, ...fetchOptions } = options;

  // Build request configuration
  const config: RequestInit = {
    ...fetchOptions,
    credentials: 'include', // ⚠️ CRITICAL: Include cookies for JWT
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
  };

  // Handle request timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  config.signal = controller.signal;

  try {
    const url = `${API_BASE_URL}${endpoint}`;
    
    if (import.meta.env.DEV) {
      console.log(`🔵 [API] ${config.method || 'GET'} ${url}`);
    }

    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    // Parse response
    const data = await response.json();

    // Handle HTTP errors
    if (!response.ok) {
      console.error(`❌ [API Error] ${response.status}:`, data);
      
      // Handle authentication errors
      if (response.status === 401 && requireAuth) {
        // Redirect to login
        window.location.href = '/login';
        throw new Error('Authentication required');
      }

      throw new Error(data.detail || data.message || `HTTP ${response.status}`);
    }

    if (import.meta.env.DEV) {
      console.log(`✅ [API Response] ${response.status}`, data);
    }

    return {
      success: true,
      data: data.data || data,
      message: data.message,
      metadata: data.metadata,
    };

  } catch (error: any) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new Error('Request timeout');
    }

    throw error;
  }
}

// Convenience methods
export const api = {
  get: <T = any>(endpoint: string, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, data?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T = any>(endpoint: string, data?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T = any>(endpoint: string, data?: any, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T = any>(endpoint: string, options?: ApiRequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'DELETE' }),
};

// Export default for easy import
export default api;
