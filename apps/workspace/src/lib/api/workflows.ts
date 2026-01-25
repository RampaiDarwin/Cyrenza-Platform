/**
 * Cyrenza Workflows API
 * 
 * Workflow CRUD, execution, versioning, and templates.
 */

import { get, post, put, del } from './client';
import type {
  Workflow,
  WorkflowListResponse,
  WorkflowCreateRequest,
  WorkflowUpdateRequest,
  WorkflowInstance,
  WorkflowInstanceListResponse,
  WorkflowTemplate,
  WorkflowTemplateListResponse,
  WorkflowVersion,
  WorkflowVersionListResponse,
  ValidateWorkflowRequest,
  ValidateWorkflowResponse,
  ExecuteWorkflowRequest,
  ExecuteWorkflowResponse,
} from './types';

export const workflowsApi = {
  // =========================================================================
  // WORKFLOW CRUD
  // =========================================================================

  /**
   * List workflows
   */
  async list(
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<WorkflowListResponse> {
    return get<WorkflowListResponse>('/workflows', { status, page, page_size: pageSize });
  },

  /**
   * Get workflow by ID
   */
  async get(workflowId: string): Promise<Workflow> {
    return get<Workflow>(`/workflows/${workflowId}`);
  },

  /**
   * Create a new workflow
   */
  async create(request: WorkflowCreateRequest): Promise<Workflow> {
    return post<Workflow>('/workflows', request);
  },

  /**
   * Update workflow (creates new version)
   */
  async update(workflowId: string, request: WorkflowUpdateRequest): Promise<Workflow> {
    return put<Workflow>(`/workflows/${workflowId}`, request);
  },

  /**
   * Delete workflow (soft delete)
   */
  async delete(workflowId: string): Promise<void> {
    return del(`/workflows/${workflowId}`);
  },

  // =========================================================================
  // WORKFLOW LIFECYCLE
  // =========================================================================

  /**
   * Publish workflow (make it executable)
   */
  async publish(workflowId: string): Promise<Workflow> {
    return post<Workflow>(`/workflows/${workflowId}/publish`, {});
  },

  /**
   * Pause workflow (stop accepting new executions)
   */
  async pause(workflowId: string): Promise<Workflow> {
    return post<Workflow>(`/workflows/${workflowId}/pause`, {});
  },

  /**
   * Activate workflow (resume from paused)
   */
  async activate(workflowId: string): Promise<Workflow> {
    return post<Workflow>(`/workflows/${workflowId}/activate`, {});
  },

  /**
   * Archive workflow (soft delete, preserves history)
   */
  async archive(workflowId: string): Promise<Workflow> {
    return post<Workflow>(`/workflows/${workflowId}/archive`, {});
  },

  /**
   * Duplicate workflow
   */
  async duplicate(workflowId: string, name?: string): Promise<Workflow> {
    return post<Workflow>(`/workflows/${workflowId}/duplicate`, { name });
  },

  // =========================================================================
  // EXECUTION
  // =========================================================================

  /**
   * Execute a workflow
   */
  async execute(
    workflowId: string,
    request?: ExecuteWorkflowRequest
  ): Promise<ExecuteWorkflowResponse> {
    return post<ExecuteWorkflowResponse>(`/workflows/${workflowId}/execute`, request || {});
  },

  /**
   * Get workflow instance
   */
  async getInstance(instanceId: string): Promise<WorkflowInstance> {
    return get<WorkflowInstance>(`/workflows/instances/${instanceId}`);
  },

  /**
   * List workflow instances
   */
  async listInstances(
    workflowId?: string,
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<WorkflowInstanceListResponse> {
    return get<WorkflowInstanceListResponse>('/workflows/instances', {
      workflow_id: workflowId,
      status,
      page,
      page_size: pageSize,
    });
  },

  /**
   * Cancel workflow instance
   */
  async cancelInstance(instanceId: string): Promise<void> {
    return post(`/workflows/instances/${instanceId}/cancel`, {});
  },

  /**
   * Retry failed step in instance
   */
  async retryStep(instanceId: string, stepId: string): Promise<WorkflowInstance> {
    return post<WorkflowInstance>(`/workflows/instances/${instanceId}/steps/${stepId}/retry`, {});
  },

  /**
   * Skip failed step in instance
   */
  async skipStep(instanceId: string, stepId: string): Promise<WorkflowInstance> {
    return post<WorkflowInstance>(`/workflows/instances/${instanceId}/steps/${stepId}/skip`, {});
  },

  // =========================================================================
  // VERSIONING
  // =========================================================================

  /**
   * Get version history
   */
  async listVersions(workflowId: string): Promise<WorkflowVersionListResponse> {
    return get<WorkflowVersionListResponse>(`/workflows/${workflowId}/versions`);
  },

  /**
   * Get specific version
   */
  async getVersion(workflowId: string, version: number): Promise<WorkflowVersion> {
    return get<WorkflowVersion>(`/workflows/${workflowId}/versions/${version}`);
  },

  /**
   * Restore workflow to specific version
   */
  async restoreVersion(workflowId: string, version: number): Promise<Workflow> {
    return post<Workflow>(`/workflows/${workflowId}/versions/${version}/restore`, {});
  },

  // =========================================================================
  // TEMPLATES
  // =========================================================================

  /**
   * List workflow templates
   */
  async listTemplates(category?: string): Promise<WorkflowTemplateListResponse> {
    return get<WorkflowTemplateListResponse>('/workflows/templates', { category });
  },

  /**
   * Get template by ID
   */
  async getTemplate(templateId: string): Promise<WorkflowTemplate> {
    return get<WorkflowTemplate>(`/workflows/templates/${templateId}`);
  },

  /**
   * Create workflow from template
   */
  async createFromTemplate(templateId: string, name: string): Promise<Workflow> {
    return post<Workflow>('/workflows/from-template', { template_id: templateId, name });
  },

  // =========================================================================
  // VALIDATION
  // =========================================================================

  /**
   * Validate workflow definition
   */
  async validate(request: ValidateWorkflowRequest): Promise<ValidateWorkflowResponse> {
    return post<ValidateWorkflowResponse>('/workflows/validate', request);
  },

  // =========================================================================
  // STREAMING
  // =========================================================================

  /**
   * Get streaming URL for workflow instance
   */
  getStreamUrl(instanceId: string): string {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    return `${baseUrl}/v1/workflows/instances/${instanceId}/stream`;
  },
};
