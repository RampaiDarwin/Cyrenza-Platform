/**
 * Cyrenza API Client - Bearer Token Authentication
 * Updated to use Authorization: Bearer header with access_token
 */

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

export interface ApiRequestOptions extends RequestInit {
  requireAuth?: boolean;
  timeout?: number;
}

/**
 * Main API request function
 * Uses native fetch with Bearer token authentication
 * 
 * Includes all required backend headers:
 * - Authorization: Bearer {access_token} from localStorage
 * - Content-Type: application/json
 * - Accept: application/json
 * - X-Workspace-ID: Current workspace context
 * - X-Request-ID: Request tracking UUID
 * - X-Client-Version: App version for compatibility
 */
export async function apiRequest<T = any>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { requireAuth = false, timeout = 30000, ...fetchOptions } = options;

  // Build standard headers for ALL requests
  const standardHeaders: Record<string, string> = {
    // Content negotiation (required by backend)
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    
    // Client identification & tracking
    'X-Client-Version': import.meta.env.VITE_APP_VERSION || '2.1.0',
    'X-Request-ID': `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  };

  // ✅ Add Bearer token authentication from localStorage
  const token = localStorage.getItem('cyrenza_token');
  if (token) {
    standardHeaders['Authorization'] = `Bearer ${token}`;
  } else if (requireAuth) {
    throw new Error('Authentication required but no token found');
  }

  // Add workspace context if available (optional but recommended)
  if (typeof window !== 'undefined') {
    const workspaceId = localStorage.getItem('currentWorkspaceId');
    if (workspaceId) {
      standardHeaders['X-Workspace-ID'] = workspaceId;
    }
    
    // Optional: Add tenant ID if multi-tenant setup
    const tenantId = localStorage.getItem('currentTenantId');
    if (tenantId) {
      standardHeaders['X-Tenant-ID'] = tenantId;
    }
  }

  // Build request configuration
  const config: RequestInit = {
    ...fetchOptions,
    // ✅ Removed credentials: 'include' - using Bearer token instead
    headers: {
      ...standardHeaders,
      ...fetchOptions.headers, // Allow override of standard headers if needed
    },
  };

  // Handle request timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  config.signal = controller.signal;

  try {
    const url = `${API_BASE_URL}${endpoint}`;
    
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method || 'GET'} ${url}`);
      console.log('[Headers]', config.headers);
      if (config.body) {
        console.log('[Body]', JSON.parse(config.body as string));
      }
    }

    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    // Parse response
    const data = await response.json();

    // Handle HTTP errors
    if (!response.ok) {
      console.error(`[API Error] ${response.status}:`, data);
      
      // Handle authentication errors
      if (response.status === 401 && requireAuth) {
        // Redirect to login
        window.location.href = '/login';
        throw new Error('Authentication required');
      }

      throw new Error(data.detail || data.message || `HTTP ${response.status}`);
    }

    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.status}`, data);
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
