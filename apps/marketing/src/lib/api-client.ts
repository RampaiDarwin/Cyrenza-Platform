/**
 * Recommended Fetch-based API Client
 * Alternative to axios-based client for lighter weight and better modern browser support
 * 
 * Based on backend integration guide recommendations
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
                     import.meta.env.VITE_API_URL || 
                     'https://api.cyrenza.com';

interface ApiRequestOptions extends RequestInit {
  requireAuth?: boolean;
}

/**
 * Main API request function with auto token refresh
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { requireAuth = false, ...fetchOptions } = options;

  const config: RequestInit = {
    ...fetchOptions,
    credentials: 'include', // CRITICAL: Include cookies for JWT authentication
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
  };

  // Add Authorization header if token exists
  if (requireAuth) {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
  }

  // Build full URL (add /api/v1 prefix if not present)
  const url = endpoint.startsWith('/api/') 
    ? `${API_BASE_URL}${endpoint}`
    : `${API_BASE_URL}/api/v1${endpoint}`;

  const response = await fetch(url, config);

  // Handle 401 - Try to refresh token
  if (response.status === 401 && requireAuth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      // Retry with new token
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${newToken}`,
      };
      const retryResponse = await fetch(url, config);
      
      if (!retryResponse.ok) {
        const error = await retryResponse.json().catch(() => ({ detail: 'Request failed' }));
        throw new Error(error.detail || `HTTP ${retryResponse.status}`);
      }
      
      return retryResponse.json();
    } else {
      // Refresh failed, redirect to login
      window.location.href = '/auth/login';
      throw new Error('Authentication required');
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Refresh access token
 */
async function refreshAccessToken(): Promise<string | null> {
  try {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      return null;
    }

    const data = await response.json();
    localStorage.setItem('access_token', data.access_token);
    
    if (data.refresh_token) {
      localStorage.setItem('refresh_token', data.refresh_token);
    }
    
    return data.access_token;
  } catch (error) {
    console.error('Token refresh failed:', error);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    return null;
  }
}

/**
 * Helper: GET request
 */
export async function get<T>(endpoint: string, requireAuth = false): Promise<T> {
  return apiRequest<T>(endpoint, { method: 'GET', requireAuth });
}

/**
 * Helper: POST request
 */
export async function post<T>(
  endpoint: string, 
  data?: any, 
  requireAuth = false
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
    requireAuth,
  });
}

/**
 * Helper: PUT request
 */
export async function put<T>(
  endpoint: string, 
  data?: any, 
  requireAuth = false
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
    requireAuth,
  });
}

/**
 * Helper: PATCH request
 */
export async function patch<T>(
  endpoint: string, 
  data?: any, 
  requireAuth = false
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(data),
    requireAuth,
  });
}

/**
 * Helper: DELETE request
 */
export async function del<T>(endpoint: string, requireAuth = false): Promise<T> {
  return apiRequest<T>(endpoint, { method: 'DELETE', requireAuth });
}

/**
 * Helper: Upload file (multipart/form-data)
 */
export async function uploadFile<T>(
  endpoint: string,
  file: File,
  additionalData?: Record<string, any>,
  requireAuth = true
): Promise<T> {
  const formData = new FormData();
  formData.append('file', file);
  
  if (additionalData) {
    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
    });
  }

  const token = requireAuth ? localStorage.getItem('access_token') : null;
  const url = endpoint.startsWith('/api/') 
    ? `${API_BASE_URL}${endpoint}`
    : `${API_BASE_URL}/api/v1${endpoint}`;

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Export default apiRequest
 */
export default apiRequest;
