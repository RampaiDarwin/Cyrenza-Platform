/**
 * Unified Service Client for Cyrenza Backend
 * 
 * Replaces 325+ REST endpoints with 7 unified services.
 * Pattern: POST /api/v1/service/{service_name}
 * 
 * ✅ UPDATED: Now uses cookie-based authentication (no localStorage tokens)
 * 
 * @version 3.0.0 - Cookie-based authentication
 */

import { api } from './apiClient';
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
  | 'workspace' 
  | 'home' 
  | 'projects' 
  | 'builder' 
  | 'wiki' 
  | 'insights' 
  | 'settings';

// ==================== CLIENT ====================

class UnifiedServiceClient {
  /**
   * Call a unified backend service
   * Uses cookie-based authentication automatically via api client
   */
  async call<T = any>(
    serviceName: ServiceName,
    request: ServiceRequest
  ): Promise<ServiceResponse<T>> {
    try {
      if (import.meta.env.DEV) {
        logger.service('request', `Service: ${serviceName}, Action: ${request.action}`, request.data);
      }

      // Use new cookie-based API client
      const response = await api.post<ServiceResponse<T>>(
        `/api/v1/service/${serviceName}`,
        request
      );

      if (import.meta.env.DEV) {
        logger.service('response', 'Success', response.data);
      }

      return response.data;
    } catch (error: any) {
      logger.error(`[Service ${serviceName}] Error`, error.response?.data || error.message);
      
      // Return error in standard format
      return {
        success: false,
        action: request.action,
        message: error.response?.data?.message || error.message || 'Service call failed',
        errors: error.response?.data?.errors,
      };
    }
  }

  /**
   * Call a service and handle errors gracefully
   * Returns null on error instead of throwing
   */
  async callSafe<T = any>(
    serviceName: ServiceName,
    request: ServiceRequest
  ): Promise<ServiceResponse<T> | null> {
    try {
      return await this.call<T>(serviceName, request);
    } catch (error) {
      logger.error(`[Service ${serviceName}] Call failed`, error);
      return null;
    }
  }
}

// ==================== SINGLETON ====================

export const unifiedServiceClient = new UnifiedServiceClient();

// ==================== CONVENIENCE FUNCTIONS ====================

/**
 * Call a unified backend service
 * @example
 * const result = await callService('workspace', {
 *   action: 'list',
 *   options: { limit: 10 }
 * });
 */
export async function callService<T = any>(
  serviceName: ServiceName,
  request: ServiceRequest
): Promise<ServiceResponse<T>> {
  return unifiedServiceClient.call<T>(serviceName, request);
}

/**
 * Call a service safely (returns null on error)
 */
export async function callServiceSafe<T = any>(
  serviceName: ServiceName,
  request: ServiceRequest
): Promise<ServiceResponse<T> | null> {
  return unifiedServiceClient.callSafe<T>(serviceName, request);
}

// ==================== SERVICE HELPERS ====================

// Workspace service
export const workspaceService = {
  list: (options?: ServiceRequest['options']) => 
    callService('workspace', { action: 'list', options }),
  
  get: (workspaceId: string) => 
    callService('workspace', { action: 'get', data: { workspace_id: workspaceId } }),
  
  create: (data: any) => 
    callService('workspace', { action: 'create', data }),
  
  update: (workspaceId: string, data: any) => 
    callService('workspace', { action: 'update', data: { workspace_id: workspaceId, ...data } }),
  
  delete: (workspaceId: string) => 
    callService('workspace', { action: 'delete', data: { workspace_id: workspaceId } }),
};

// Projects service
export const projectsService = {
  list: (workspaceId: string, options?: ServiceRequest['options']) => 
    callService('projects', { action: 'list', data: { workspace_id: workspaceId }, options }),
  
  get: (projectId: string) => 
    callService('projects', { action: 'get', data: { project_id: projectId } }),
  
  create: (workspaceId: string, data: any) => 
    callService('projects', { action: 'create', data: { workspace_id: workspaceId, ...data } }),
  
  update: (projectId: string, data: any) => 
    callService('projects', { action: 'update', data: { project_id: projectId, ...data } }),
  
  delete: (projectId: string) => 
    callService('projects', { action: 'delete', data: { project_id: projectId } }),
};

// Wiki service
export const wikiService = {
  list: (workspaceId: string, options?: ServiceRequest['options']) => 
    callService('wiki', { action: 'list', data: { workspace_id: workspaceId }, options }),
  
  get: (pageId: string) => 
    callService('wiki', { action: 'get', data: { page_id: pageId } }),
  
  create: (workspaceId: string, data: any) => 
    callService('wiki', { action: 'create', data: { workspace_id: workspaceId, ...data } }),
  
  update: (pageId: string, data: any) => 
    callService('wiki', { action: 'update', data: { page_id: pageId, ...data } }),
  
  delete: (pageId: string) => 
    callService('wiki', { action: 'delete', data: { page_id: pageId } }),
  
  search: (workspaceId: string, query: string) => 
    callService('wiki', { action: 'search', data: { workspace_id: workspaceId, query } }),
};

// Settings service
export const settingsService = {
  get: (workspaceId: string) => 
    callService('settings', { action: 'get', data: { workspace_id: workspaceId } }),
  
  update: (workspaceId: string, settings: any) => 
    callService('settings', { action: 'update', data: { workspace_id: workspaceId, ...settings } }),
};

// Export all
export default unifiedServiceClient;
