/**
 * Cyrenza API Client
 * Centralized API client for all backend communication
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { API_BASE_URL, buildUrl } from '@/config/api-config';
import { guardPrivateApiCall } from '@/utils/apiGuard';

/**
 * API Client Configuration
 */
interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
}

/**
 * Default configuration
 */
const defaultConfig: ApiClientConfig = {
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

/**
 * Create Axios instance with credentials support
 */
const axiosInstance: AxiosInstance = axios.create({
  ...defaultConfig,
  withCredentials: true, // CRITICAL: Enable cookies for JWT authentication
});

/**
 * Request interceptor - Add auth token
 */
axiosInstance.interceptors.request.use(
  (config) => {
    // 🚫 Guard: Block private API calls in marketing app
    const url = config.url || '';
    guardPrivateApiCall(url);
    
    // Get token from localStorage (use access_token for consistency with backend)
    const token = localStorage.getItem('access_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log(' API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        data: config.data,
      });
    }
    
    return config;
  },
  (error) => {
    console.error(' Request Error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Handle errors globally
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(' API Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data,
      });
    }
    
    return response;
  },
  async (error: AxiosError) => {
    // Log error in development
    if (import.meta.env.DEV) {
      console.error(' API Error:', {
        status: error.response?.status,
        url: error.config?.url,
        message: error.message,
        data: error.response?.data,
      });
    }
    
    // Handle 401 - Unauthorized
    if (error.response?.status === 401) {
      // Try to refresh token
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(buildUrl('/api/v1/auth/refresh'), {
            refresh_token: refreshToken,
          }, {
            withCredentials: true,
          });
          
          const newToken = response.data.access_token;
          localStorage.setItem('access_token', newToken);
          
          // Retry original request
          if (error.config) {
            error.config.headers.Authorization = `Bearer ${newToken}`;
            return axiosInstance.request(error.config);
          }
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }
    
    // Handle 403 - Forbidden
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data);
    }
    
    // Handle 404 - Not Found
    if (error.response?.status === 404) {
      console.error('Resource not found:', error.config?.url);
    }
    
    // Handle 429 - Rate Limit
    if (error.response?.status === 429) {
      console.error('Rate limit exceeded:', error.response.data);
    }
    
    // Handle 500 - Server Error
    if (error.response?.status === 500) {
      console.error('Server error:', error.response.data);
    }
    
    return Promise.reject(error);
  }
);

/**
 * API Client Class
 */
class ApiClient {
  // Methods added via prototype (see bottom of file)
  callService!: <TData = any>(
    service: any,
    action: string,
    data?: TData,
    options?: any
  ) => Promise<any>;
  
  callServiceSafe!: <TData = any>(
    service: any,
    action: string,
    data?: TData,
    options?: any
  ) => Promise<any>;

  /**
   * GET request
   */
  async get<T = any>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.get<T>(endpoint, config);
    return response.data;

  }

  /**
   * POST request
   */
  async post<T = any>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.post<T>(endpoint, data, config);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T = any>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.put<T>(endpoint, data, config);
    return response.data;
  }

  /**
   * PATCH request
   */
  async patch<T = any>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.patch<T>(endpoint, data, config);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T = any>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.delete<T>(endpoint, config);
    return response.data;
  }

  /**
   * Upload file (multipart/form-data)
   */
  async upload<T = any>(endpoint: string, file: File, additionalData?: Record<string, any>): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);
    
    if (additionalData) {
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, typeof value === 'object' ? JSON.stringify(value) : value);
      });
    }
    
    const response = await axiosInstance.post<T>(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  /**
   * Download file
   */
  async download(endpoint: string, filename: string): Promise<void> {
    const response = await axiosInstance.get(endpoint, {
      responseType: 'blob',
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  /**
   * Set auth token
   */
  setAuthToken(token: string): void {
    localStorage.setItem('access_token', token);
  }

  /**
   * Set refresh token
   */
  setRefreshToken(token: string): void {
    localStorage.setItem('refresh_token', token);
  }

  /**
   * Clear auth tokens
   */
  clearAuth(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }

  /**
   * Get auth token
   */
  getAuthToken(): string | null {
    return localStorage.getItem('access_token');
  }

}

/**
 * Export singleton instance
 */
export const apiClient = new ApiClient();

/**
 * Export axios instance for advanced usage
 */
export { axiosInstance };

/**
 * Export default
 */
export default apiClient;

// ==================== UNIFIED SERVICES INTEGRATION ====================

import { callService, callServiceSafe, type ServiceName, type ServiceRequest, type ServiceResponse } from './unified-service';

// Export unified service functions
export { callService, callServiceSafe };
export type { ServiceName, ServiceRequest, ServiceResponse };

// Extend ApiClient interface for prototype methods
declare module './apiClient' {
  interface ApiClient {
    callService<TData = any, TResponse = any>(
      service: ServiceName,
      action: string,
      data?: TData,
      options?: any
    ): Promise<ServiceResponse<TResponse>>;
    
    callServiceSafe<TData = any, TResponse = any>(
      service: ServiceName,
      action: string,
      data?: TData,
      options?: any
    ): Promise<TResponse | null>;
  }
}

ApiClient.prototype.callService = async function<TData = any, TResponse = any>(
  service: ServiceName,
  action: string,
  data?: TData,
  options?: ServiceRequest['options']
): Promise<ServiceResponse<TResponse>> {
  return callService<TData, TResponse>(service, action, data, options);
};

ApiClient.prototype.callServiceSafe = async function<TData = any, TResponse = any>(
  service: ServiceName,
  action: string,
  data?: TData,
  options?: ServiceRequest['options']
): Promise<TResponse | null> {
  return callServiceSafe<TData, TResponse>(service, action, data, options);
};

// ==================== UNIFIED SERVICE MODULES ====================

// Import all unified service modules (excluding outputs to avoid circular dependency)
import { homeService } from './home.service';
import { projectsService } from './projects.service';
import { builderService } from './builder.service';
import { wikiService } from './wiki.service';
import { settingsService } from './settings.service';
import { agentsService } from './agents.service';

// Export all unified service modules
export {
  homeService,
  projectsService,
  builderService,
  wikiService,
  settingsService,
  agentsService,
};

// Note: outputsService is exported from index.ts to avoid circular dependency

// ==================== UNIFIED SERVICES NAMESPACE ====================

/**
 * Unified Services - All backend services in one place
 * Use this for easy access to all services
 * 
 * @example
 * import { unifiedServices } from '@/services/apiClient';
 * 
 * const dashboard = await unifiedServices.home.getDashboard();
 * const projects = await unifiedServices.projects.list('workspace_123');
 * const insights = await unifiedServices.insights.list('workspace_123');
 */
export const unifiedServices = {
  home: homeService,
  projects: projectsService,
  builder: builderService,
  wiki: wikiService,
  settings: settingsService,
  agents: agentsService,
  // outputs: outputsService, // Removed to avoid circular dependency - import directly from outputs.service
};
