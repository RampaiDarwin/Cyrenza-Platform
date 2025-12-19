/**
 * Unified Service Client for Cyrenza Backend
 * 
 * Replaces 325+ REST endpoints with 7 unified services.
 * Pattern: POST /service/{service_name}
 * 
 * ✅ UPDATED: Now uses Bearer token authentication from localStorage
 * 
 * @version 4.0.0 - Bearer token authentication
 * @date October 22, 2025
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
  | 'settings'
  | 'agents'
  | 'multi-agent'
  | 'ensemble';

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
        `/service/${serviceName}`,
        request
      );

      if (import.meta.env.DEV) {
        logger.service('response', 'Success', response.data);
      }

      return response.data!; // Non-null assertion - api.post always returns data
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
// Backward-compatible callService that accepts both old and new patterns
export async function callService<TReq = any, TRes = any>(
  serviceName: ServiceName,
  actionOrRequest: string | ServiceRequest,
  data?: TReq
): Promise<ServiceResponse<TRes>> {
  // Handle old 3-parameter pattern: callService('workspace', 'list', {id: '123'})
  if (typeof actionOrRequest === 'string') {
    const request: ServiceRequest = {
      action: actionOrRequest,
      data: data,
    };
    return unifiedServiceClient.call<TRes>(serviceName, request);
  }
  
  // Handle new 2-parameter pattern: callService('workspace', {action: 'list', data: {...}})
  return unifiedServiceClient.call<TRes>(serviceName, actionOrRequest);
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

/**
 * Service-specific helpers for better TypeScript support
 * Matches backend unified services specification v2.0.0
 */
export const services = {
  /**
   * Workspace Service - Workspace Management
   */
  workspace: {
    create: (data: any) => callService('workspace', { action: 'create', data }),
    get: (id: string) => callService('workspace', { action: 'get', data: { id } }),
    update: (id: string, data: any) => callService('workspace', { action: 'update', data: { id, ...data } }),
    delete: (id: string) => callService('workspace', { action: 'delete', data: { id } }),
    list: (options?: ServiceRequest['options']) => callService('workspace', { action: 'list', options }),
    addMember: (id: string, user_id: string, role: string) => 
      callService('workspace', { action: 'add_member', data: { workspace_id: id, user_id, role } }),
    removeMember: (id: string, user_id: string) => 
      callService('workspace', { action: 'remove_member', data: { workspace_id: id, user_id } }),
    updateMember: (id: string, user_id: string, role: string) => 
      callService('workspace', { action: 'update_member', data: { workspace_id: id, user_id, role } }),
    listMembers: (id: string) => callService('workspace', { action: 'list_members', data: { workspace_id: id } }),
    createInvite: (id: string, email: string, role: string) => 
      callService('workspace', { action: 'create_invite', data: { workspace_id: id, email, role } }),
    listInvites: (id: string) => callService('workspace', { action: 'list_invites', data: { workspace_id: id } }),
    revokeInvite: (id: string, invite_id: string) => 
      callService('workspace', { action: 'revoke_invite', data: { workspace_id: id, invite_id } }),
    getStats: (id: string) => callService('workspace', { action: 'get_stats', data: { workspace_id: id } }),
    export: (id: string) => callService('workspace', { action: 'export', data: { workspace_id: id } }),
    import: (id: string, data: any) => callService('workspace', { action: 'import', data: { workspace_id: id, ...data } }),
  },
  
  /**
   * Home Service - AI Chat Interface
   */
  home: {
    getWelcome: () => callService('home', { action: 'get_welcome' }),
    sendMessage: (message: string, workspace_id?: string) => 
      callService('home', { action: 'send_message', data: { message, workspace_id } }),
    getConversation: () => callService('home', { action: 'get_conversation' }),
    getTaskPanel: () => callService('home', { action: 'get_task_panel' }),
    clearConversation: () => callService('home', { action: 'clear_conversation' }),
    getWorkspaceContext: (workspace_id: string) => 
      callService('home', { action: 'get_workspace_context', data: { workspace_id } }),
  },
  
  /**
   * Projects Service - Projects & Canvas Operations
   * NOTE: Canvas operations are in the projects service, NOT builder!
   */
  projects: {
    // Project operations
    create: (data: any) => callService('projects', { action: 'create', data }),
    get: (id: string) => callService('projects', { action: 'get', data: { id } }),
    update: (id: string, data: any) => callService('projects', { action: 'update', data: { id, ...data } }),
    delete: (id: string) => callService('projects', { action: 'delete', data: { id } }),
    list: (workspace_id: string, options?: ServiceRequest['options']) => 
      callService('projects', { action: 'list', data: { workspace_id }, options }),
    
    // Task operations
    createTask: (project_id: string, data: any) => 
      callService('projects', { action: 'create_task', data: { project_id, ...data } }),
    getTasks: (project_id: string) => 
      callService('projects', { action: 'get_tasks', data: { project_id } }),
    
    // Canvas operations (CRITICAL: Canvas is under projects service!)
    addCanvas: (project_id: string, data: any) =>
      callService('projects', { action: 'add_canvas', data: { project_id, ...data } }),
    getCanvas: (canvas_id: string) =>
      callService('projects', { action: 'get_canvas', data: { canvas_id } }),
    updateCanvas: (canvas_id: string, data: any) =>
      callService('projects', { action: 'update_canvas', data: { canvas_id, ...data } }),
    listCanvases: (project_id: string) =>
      callService('projects', { action: 'list_canvases', data: { project_id } }),
  },
  
  /**
   * Builder Service - Workflow Automation ONLY
   * NOTE: This service is for WORKFLOWS ONLY, not canvas/wiki/documents!
   */
  builder: {
    createWorkflow: (data: any) => callService('builder', { action: 'create_workflow', data }),
    getWorkflow: (id: string) => callService('builder', { action: 'get_workflow', data: { id } }),
    updateWorkflow: (id: string, data: any) =>
      callService('builder', { action: 'update_workflow', data: { id, ...data } }),
    deleteWorkflow: (id: string) => callService('builder', { action: 'delete_workflow', data: { id } }),
    listWorkflows: (options?: ServiceRequest['options']) => callService('builder', { action: 'list_workflows', options }),
    executeWorkflow: (workflow_id: string, data: any) =>
      callService('builder', { action: 'execute_workflow', data: { workflow_id, ...data } }),
    getExecution: (execution_id: string) =>
      callService('builder', { action: 'get_execution', data: { execution_id } }),
    listExecutions: (workflow_id: string) =>
      callService('builder', { action: 'list_executions', data: { workflow_id } }),
  },
  
  /**
   * Wiki Service - Knowledge Base
   */
  wiki: {
    create: (data: any) => callService('wiki', { action: 'create', data }),
    get: (id: string) => callService('wiki', { action: 'get', data: { id } }),
    update: (id: string, data: any) => callService('wiki', { action: 'update', data: { id, ...data } }),
    delete: (id: string) => callService('wiki', { action: 'delete', data: { id } }),
    list: (options?: ServiceRequest['options']) => callService('wiki', { action: 'list', options }),
    search: (query: string) => callService('wiki', { action: 'search', data: { query } }),
    generateFromDocuments: (doc_ids: number[], title?: string) => 
      callService('wiki', { action: 'generate_from_documents', data: { doc_ids, title } }),
    getByCategory: (category: string) => callService('wiki', { action: 'get_by_category', data: { category } }),
    getRecent: (limit?: number) => callService('wiki', { action: 'get_recent', data: { limit } }),
    getPopular: (limit?: number) => callService('wiki', { action: 'get_popular', data: { limit } }),
  },
  
  /**
   * Insights Service - AI Analytics
   */
  insights: {
    create: (data: any) => callService('insights', { action: 'create', data }),
    get: (id: string) => callService('insights', { action: 'get', data: { id } }),
    delete: (id: string) => callService('insights', { action: 'delete', data: { id } }),
    list: (options?: ServiceRequest['options']) => callService('insights', { action: 'list', options }),
    getByType: (type: string) => callService('insights', { action: 'get_by_type', data: { type } }),
    getByPriority: (priority: string) => 
      callService('insights', { action: 'get_by_priority', data: { priority } }),
    filter: (filters: any) => callService('insights', { action: 'filter', data: filters }),
    markViewed: (id: string) => callService('insights', { action: 'mark_viewed', data: { id } }),
    dismiss: (id: string) => callService('insights', { action: 'dismiss', data: { id } }),
    getDashboard: () => callService('insights', { action: 'get_dashboard' }),
    export: (format?: string) => callService('insights', { action: 'export', data: { format } }),
  },
  
  /**
   * Settings Service - Configuration & Integrations
   */
  settings: {
    get: () => callService('settings', { action: 'get' }),
    update: (data: any) => callService('settings', { action: 'update', data }),
    getMembers: () => callService('settings', { action: 'get_members' }),
    addMember: (user_id: string, role: string) => 
      callService('settings', { action: 'add_member', data: { user_id, role } }),
    removeMember: (user_id: string) => callService('settings', { action: 'remove_member', data: { user_id } }),
    listIntegrations: () => callService('settings', { action: 'list_integrations' }),
    connectIntegration: (provider: string, config: any) => 
      callService('settings', { action: 'connect_integration', data: { provider, config } }),
    disconnectIntegration: (provider: string) => 
      callService('settings', { action: 'disconnect_integration', data: { provider } }),
    getBilling: () => callService('settings', { action: 'get_billing' }),
    updateBilling: (data: any) => callService('settings', { action: 'update_billing', data }),
  },
  
  /**
   * Multi-Agent Service - Coordinate Multiple AI Employees
   * NOTE: For single agent operations, use agents service. This is for coordinated multi-agent workflows.
   */
  'multi-agent': {
    createWorkflow: (data: any) => callService('multi-agent', { action: 'create_workflow', data }),
    getWorkflow: (workflow_id: string) => callService('multi-agent', { action: 'get_workflow', data: { workflow_id } }),
    updateWorkflow: (workflow_id: string, data: any) => 
      callService('multi-agent', { action: 'update_workflow', data: { workflow_id, ...data } }),
    deleteWorkflow: (workflow_id: string) => callService('multi-agent', { action: 'delete_workflow', data: { workflow_id } }),
    listWorkflows: (filters?: any, options?: ServiceRequest['options']) => 
      callService('multi-agent', { action: 'list_workflows', data: filters, options }),
    executeWorkflow: (data: any) => callService('multi-agent', { action: 'execute_workflow', data }),
    getWorkflowStatus: (execution_id: string) => 
      callService('multi-agent', { action: 'get_workflow_status', data: { execution_id } }),
    cancelWorkflow: (execution_id: string) => callService('multi-agent', { action: 'cancel_workflow', data: { execution_id } }),
    pauseWorkflow: (execution_id: string) => callService('multi-agent', { action: 'pause_workflow', data: { execution_id } }),
    resumeWorkflow: (execution_id: string) => callService('multi-agent', { action: 'resume_workflow', data: { execution_id } }),
  },
  
  /**
   * Ensemble Service - Pre-Coordinated AI Employee Teams
   * NOTE: 8 available ensembles (Financial, Healthcare, Legal, Tech, Marketing, RE, Supply Chain, Education)
   */
  ensemble: {
    listEnsembles: (filters?: any) => callService('ensemble', { action: 'list_ensembles', data: filters }),
    getEnsemble: (ensemble_id: string) => callService('ensemble', { action: 'get_ensemble', data: { ensemble_id } }),
    executeEnsemble: (data: any) => callService('ensemble', { action: 'execute_ensemble', data }),
    getExecutionStatus: (execution_id: string) => 
      callService('ensemble', { action: 'get_execution_status', data: { execution_id } }),
    cancelExecution: (execution_id: string) => callService('ensemble', { action: 'cancel_execution', data: { execution_id } }),
    pauseExecution: (execution_id: string) => callService('ensemble', { action: 'pause_execution', data: { execution_id } }),
    resumeExecution: (execution_id: string) => callService('ensemble', { action: 'resume_execution', data: { execution_id } }),
    listExecutions: (filters?: any, options?: ServiceRequest['options']) => 
      callService('ensemble', { action: 'list_executions', data: filters, options }),
  }
};

// Legacy service helpers (backward compatibility)
export const workspaceService = services.workspace;
export const projectsService = services.projects;
export const wikiService = services.wiki;
export const settingsService = services.settings;
export const multiAgentService = services['multi-agent'];
export const ensembleService = services.ensemble;

// Export all
export default unifiedServiceClient;
