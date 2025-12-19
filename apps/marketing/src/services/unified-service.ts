/**
 * Unified Service Client for Cyrenza Backend
 * 
 * Replaces 325+ REST endpoints with 7 unified services.
 * Pattern: POST /api/v1/service/{service_name}
 * 
 * @version 2.0.0
 */

import axios, { AxiosInstance, AxiosError } from 'axios';
import { logger } from '@/utils/logger';

// ==================== TYPES ====================

export interface ServiceRequest<T = any> {
  action: string;
  data?: T;
  options?: {
    page?: number;
    limit?: number;
    filters?: Record<string, any>;
    sort?: string;
    [key: string]: any;
  };
}

export interface ServiceResponse<T = any> {
  success: boolean;
  action: string;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
  metadata?: {
    page?: number;
    limit?: number;
    total?: number;
    has_more?: boolean;
    [key: string]: any;
  };
}

export type ServiceName = 
  | 'agents'
  | 'workspace' 
  | 'home' 
  | 'projects' 
  | 'builder' 
  | 'wiki' 
  | 'insights' 
  | 'settings';

// ==================== CLIENT ====================

class UnifiedServiceClient {
  private client: AxiosInstance;
  private backendConfigured: boolean = false;

  constructor() {
    const baseURL = import.meta.env.VITE_API_BASE_URL ||
                    import.meta.env.VITE_API_URL ||
                    import.meta.env.VITE_BACKEND_URL;
    
    // Check if backend is configured
    this.backendConfigured = !!baseURL && baseURL !== '';
    
    if (!this.backendConfigured) {
      logger.warn('Backend API not configured - running in offline mode');
    }
    
    this.client = axios.create({
      baseURL: baseURL || 'http://localhost:8000', // Fallback to prevent errors
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
      timeout: 30000,
    });

    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        // Log in development
        if (import.meta.env.DEV) {
          logger.service('request', `${config.method?.toUpperCase()} ${config.url}`, config.data);
        }
        
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response) => {
        if (import.meta.env.DEV) {
          logger.service('response', 'Success', response.data);
        }
        return response;
      },
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Try to refresh token
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
              const baseURL = import.meta.env.VITE_API_BASE_URL || 
                             import.meta.env.VITE_API_URL || 
                             'https://api.cyrenza.com';
              const response = await axios.post(`${baseURL}/api/v1/auth/refresh`, {
                refresh_token: refreshToken,
              });
              
              const newToken = response.data.access_token;
              localStorage.setItem('access_token', newToken);
              
              // Retry original request
              if (error.config) {
                error.config.headers.Authorization = `Bearer ${newToken}`;
                return this.client.request(error.config);
              }
            }
          } catch (refreshError) {
            // Refresh failed, clear auth and redirect
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            window.location.href = '/login';
          }
        }
        
        logger.error('[Service] Error', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Call a unified service
   * 
   * @example
   * const workspace = await serviceClient.call('workspace', 'create', {
   *   name: 'Q4 Planning',
   *   description: 'Quarterly planning workspace'
   * });
   * 
   * @example
   * const projects = await serviceClient.call('projects', 'list', {
   *   workspace_id: '123'
   * }, {
   *   page: 1,
   *   limit: 20
   * });
   */
  async call<TData = any, TResponse = any>(
    service: ServiceName,
    action: string,
    data?: TData,
    options?: ServiceRequest['options']
  ): Promise<ServiceResponse<TResponse>> {
    // Return empty response if backend not configured (local dev mode)
    if (!this.backendConfigured) {
      logger.service(service, action, 'Skipped - backend not configured');
      return {
        success: true,
        action,
        data: {} as TResponse,
        message: 'Backend not configured - running in offline mode',
      };
    }

    try {
      const response = await this.client.post<ServiceResponse<TResponse>>(
        `/api/v1/service/${service}`,
        {
          action,
          data: data || {},
          options: options || {},
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message || 'Service call failed');
      }

      return response.data;
    } catch (error: any) {
      logger.error(`[Service] ${service}.${action} failed`, error);
      
      // Re-throw with better error message
      if (error.response?.data) {
        throw new Error(error.response.data.message || 'Service call failed');
      }
      throw error;
    }
  }

  /**
   * Call with automatic error handling (returns null on error)
   */
  async callSafe<TData = any, TResponse = any>(
    service: ServiceName,
    action: string,
    data?: TData,
    options?: ServiceRequest['options']
  ): Promise<TResponse | null> {
    try {
      const response = await this.call<TData, TResponse>(service, action, data, options);
      return response.data || null;
    } catch (error) {
      // Error already logged in call()
      return null;
    }
  }
}

// ==================== EXPORTS ====================

// Singleton instance
export const serviceClient = new UnifiedServiceClient();

// Convenience functions (matches existing pattern)
export const callService = <TData = any, TResponse = any>(
  service: ServiceName,
  action: string,
  data?: TData,
  options?: ServiceRequest['options']
) => serviceClient.call<TData, TResponse>(service, action, data, options);

export const callServiceSafe = <TData = any, TResponse = any>(
  service: ServiceName,
  action: string,
  data?: TData,
  options?: ServiceRequest['options']
) => serviceClient.callSafe<TData, TResponse>(service, action, data, options);

export default serviceClient;
