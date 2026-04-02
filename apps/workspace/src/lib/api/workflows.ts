/**
 * Cyrenza Prompt-Based Workflows API
 * 
 * API client for the conversational, human-supervised AI work execution system.
 * This is NOT a traditional visual workflow builder - it uses natural language
 * and AI-driven execution with human checkpoints.
 */

import { get, post, put, del } from './client';
import { getApiUrl } from '@/lib/env';
import type {
  WorkflowTemplate,
  WorkflowRun,
  WorkflowMessage,
  Checkpoint,
  WorkflowArtifact,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  StartRunRequest,
  SendWorkflowMessageRequest,
  RespondToCheckpointRequest,
  WorkflowMessageResponse,
  WorkflowIndustry,
  MarketplaceListing,
  MarketplaceListingDetail,
  MarketplaceTier,
  InstallTemplateResponse,
  RateListingRequest,
  RegenerateResponse,
  EditPhaseRequest,
  EditPhaseResponse,
  TemplateVersion,
  ParseWorkflowResponse,
} from '@/stores/workflows/types';

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

// =============================================================================
// WORKFLOW TEMPLATES API
// =============================================================================

export const workflowTemplatesApi = {
  /**
   * List workflow templates
   * @param executionMode - Comma-separated filter, e.g. "autonomous,scheduled" or "interactive"
   */
  async list(
    industry?: WorkflowIndustry,
    page = 1,
    pageSize = 20,
    executionMode?: string,
  ): Promise<PaginatedResponse<WorkflowTemplate>> {
    return get<PaginatedResponse<WorkflowTemplate>>('/workflows/templates', {
      industry,
      page,
      page_size: pageSize,
      execution_mode: executionMode,
    });
  },

  /**
   * Get template by ID
   */
  async get(templateId: string): Promise<WorkflowTemplate> {
    return get<WorkflowTemplate>(`/workflows/templates/${templateId}`);
  },

  /**
   * Create a new workflow template
   */
  async create(request: CreateTemplateRequest): Promise<WorkflowTemplate> {
    return post<WorkflowTemplate>('/workflows/templates', request);
  },

  /**
   * Update a workflow template
   */
  async update(templateId: string, request: UpdateTemplateRequest): Promise<WorkflowTemplate> {
    return put<WorkflowTemplate>(`/workflows/templates/${templateId}`, request);
  },

  /**
   * Delete a workflow template (soft delete)
   */
  async delete(templateId: string): Promise<void> {
    return del(`/workflows/templates/${templateId}`);
  },

  /**
   * Publish a draft template (make it active)
   */
  async publish(templateId: string): Promise<WorkflowTemplate> {
    return post<WorkflowTemplate>(`/workflows/templates/${templateId}/publish`, {});
  },

  /**
   * List all versions of a template
   */
  async listVersions(templateId: string): Promise<{ versions: TemplateVersion[] }> {
    return get<{ versions: TemplateVersion[] }>(`/workflows/templates/${templateId}/versions`);
  },

  /**
   * Get a specific version of a template
   */
  async getVersion(templateId: string, version: number): Promise<WorkflowTemplate> {
    return get<WorkflowTemplate>(`/workflows/templates/${templateId}/versions/${version}`);
  },

  /**
   * Rollback a template to a previous version
   */
  async rollback(templateId: string, version: number): Promise<WorkflowTemplate> {
    return post<WorkflowTemplate>(`/workflows/templates/${templateId}/rollback/${version}`, {});
  },

  /**
   * Parse natural language into a workflow template
   * POST /workflows/parse
   */
  async parse(
    text: string,
    workspaceId?: string,
    context?: Record<string, unknown>,
  ): Promise<ParseWorkflowResponse> {
    return post<ParseWorkflowResponse>('/workflows/parse', {
      text,
      workspace_id: workspaceId,
      context: context || {},
    });
  },
};

// =============================================================================
// WORKFLOW RUNS API
// =============================================================================

export const workflowRunsApi = {
  /**
   * Start a new workflow run
   */
  async start(request: StartRunRequest): Promise<WorkflowRun> {
    return post<WorkflowRun>('/workflows/runs', request);
  },

  /**
   * List workflow runs
   */
  async list(
    templateId?: string,
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<PaginatedResponse<WorkflowRun>> {
    return get<PaginatedResponse<WorkflowRun>>('/workflows/runs', {
      template_id: templateId,
      status,
      page,
      page_size: pageSize,
    });
  },

  /**
   * Get a specific run
   */
  async get(runId: string): Promise<WorkflowRun> {
    return get<WorkflowRun>(`/workflows/runs/${runId}`);
  },

  /**
   * Send a message in a run (conversational)
   */
  async sendMessage(
    runId: string,
    request: SendWorkflowMessageRequest
  ): Promise<WorkflowMessageResponse> {
    return post<WorkflowMessageResponse>(`/workflows/runs/${runId}/messages`, request);
  },

  /**
   * Get messages for a run
   */
  async getMessages(runId: string): Promise<WorkflowMessage[]> {
    return get<WorkflowMessage[]>(`/workflows/runs/${runId}/messages`);
  },

  /**
   * Pause an active run
   */
  async pause(runId: string): Promise<WorkflowRun> {
    return post<WorkflowRun>(`/workflows/runs/${runId}/pause`, {});
  },

  /**
   * Resume a paused run
   */
  async resume(runId: string): Promise<WorkflowRun> {
    return post<WorkflowRun>(`/workflows/runs/${runId}/resume`, {});
  },

  /**
   * Cancel an active run
   */
  async cancel(runId: string): Promise<WorkflowRun> {
    return post<WorkflowRun>(`/workflows/runs/${runId}/cancel`, {});
  },

  /**
   * Get artifacts for a run
   */
  async getArtifacts(runId: string): Promise<WorkflowArtifact[]> {
    return get<WorkflowArtifact[]>(`/workflows/runs/${runId}/artifacts`);
  },

  /**
   * Regenerate the last completed phase output
   * POST /workflows/runs/{run_id}/regenerate
   */
  async regenerate(runId: string): Promise<RegenerateResponse> {
    return post<RegenerateResponse>(`/workflows/runs/${runId}/regenerate`, {});
  },

  /**
   * Edit a phase output and optionally continue the workflow
   * POST /workflows/runs/{run_id}/edit
   */
  async editPhase(runId: string, request: EditPhaseRequest): Promise<EditPhaseResponse> {
    return post<EditPhaseResponse>(`/workflows/runs/${runId}/edit`, request);
  },

  /**
   * Get checkpoints for a run
   */
  async getCheckpoints(runId: string): Promise<Checkpoint[]> {
    return get<Checkpoint[]>(`/workflows/runs/${runId}/checkpoints`);
  },

  /**
   * Get streaming URL for a run (SSE endpoint)
   * POST with { message, attachments } body — uses same SSE events as chat
   */
  getStreamUrl(runId: string): string {
    return `${getApiUrl()}/v1/workflows/runs/${runId}/stream`;
  },
};

// =============================================================================
// MARKETPLACE API
// =============================================================================

export const workflowMarketplaceApi = {
  /**
   * List marketplace listings
   */
  async list(options?: {
    industry?: WorkflowIndustry;
    tier?: MarketplaceTier;
    q?: string;
    page?: number;
    page_size?: number;
  }): Promise<{ listings: MarketplaceListing[]; total: number; page: number; page_size: number }> {
    return get('/workflows/marketplace/listings', options);
  },

  /**
   * Get listing details
   */
  async get(listingId: string): Promise<MarketplaceListingDetail> {
    return get<MarketplaceListingDetail>(`/workflows/marketplace/listings/${listingId}`);
  },

  /**
   * Install template from listing to workspace
   */
  async install(listingId: string, workspaceId: string): Promise<InstallTemplateResponse> {
    return post<InstallTemplateResponse>(`/workflows/marketplace/listings/${listingId}/install`, {
      workspace_id: workspaceId,
    });
  },

  /**
   * Rate/review a listing
   */
  async rate(listingId: string, request: RateListingRequest): Promise<void> {
    return post(`/workflows/marketplace/listings/${listingId}/rate`, request);
  },

  /**
   * Get featured listings
   */
  async featured(): Promise<{ featured: MarketplaceListing[] }> {
    return get('/workflows/marketplace/featured');
  },
};

// =============================================================================
// CHECKPOINTS API
// =============================================================================

export const workflowCheckpointsApi = {
  /**
   * Get checkpoints for a run
   */
  async getForRun(runId: string): Promise<Checkpoint[]> {
    return get<Checkpoint[]>(`/workflows/runs/${runId}/checkpoints`);
  },

  /**
   * Respond to a checkpoint
   */
  async respond(
    runId: string,
    checkpointId: string,
    request: RespondToCheckpointRequest
  ): Promise<WorkflowRun> {
    return post<WorkflowRun>(
      `/workflows/runs/${runId}/checkpoints/${checkpointId}/respond`,
      request
    );
  },

  /**
   * Get all pending checkpoints for the current user
   */
  async getPending(): Promise<Checkpoint[]> {
    return get<Checkpoint[]>('/workflows/checkpoints/pending');
  },
};

// =============================================================================
// LEGACY API (For backwards compatibility)
// =============================================================================

/**
 * @deprecated Use workflowTemplatesApi and workflowRunsApi instead
 */
export const workflowsApi = {
  // Map old methods to new template API
  async list(_status?: string, page = 1, pageSize = 20) {
    const response = await workflowTemplatesApi.list(undefined, page, pageSize);
    return {
      items: response.items.map(mapTemplateToLegacyWorkflow),
      total: response.total,
      page: response.page,
      page_size: response.page_size,
    };
  },

  async get(workflowId: string) {
    const template = await workflowTemplatesApi.get(workflowId);
    return mapTemplateToLegacyWorkflow(template);
  },

  async create(request: {
    name: string;
    description?: string;
    steps?: Array<{ id: string; type: string; name: string; config: Record<string, unknown> }>;
    trigger?: { type: string; config?: Record<string, unknown> };
  }) {
    const template = await workflowTemplatesApi.create({
      name: request.name,
      description: request.description,
      industry: 'business',
      instructions: request.description || '',
      reference_materials: [],
      data_sources: [],
      agents: [],
      expected_outputs: [],
    });
    return mapTemplateToLegacyWorkflow(template);
  },

  async update(workflowId: string, request: {
    name?: string;
    description?: string;
    steps?: Array<{ id: string; type: string; name: string; config: Record<string, unknown> }>;
    trigger?: { type: string; config?: Record<string, unknown> };
  }) {
    const template = await workflowTemplatesApi.update(workflowId, {
      name: request.name,
      description: request.description,
    });
    return mapTemplateToLegacyWorkflow(template);
  },

  async delete(workflowId: string) {
    return workflowTemplatesApi.delete(workflowId);
  },

  async publish(workflowId: string) {
    const template = await workflowTemplatesApi.publish(workflowId);
    return mapTemplateToLegacyWorkflow(template);
  },

  async pause(workflowId: string) {
    // No direct equivalent - archive instead
    return this.get(workflowId);
  },

  async activate(workflowId: string) {
    return this.publish(workflowId);
  },

  async archive(workflowId: string) {
    return this.delete(workflowId);
  },

  async duplicate(workflowId: string, name?: string) {
    const original = await workflowTemplatesApi.get(workflowId);
    return workflowTemplatesApi.create({
      name: name || `${original.name} (Copy)`,
      description: original.description,
      industry: original.industry,
      instructions: original.instructions,
      reference_materials: original.reference_materials,
      data_sources: original.data_sources,
      agents: original.agents,
      expected_outputs: original.expected_outputs,
    });
  },

  async execute(workflowId: string, request?: { inputs?: Record<string, unknown> }) {
    const run = await workflowRunsApi.start({
      template_id: workflowId,
      initial_context: request?.inputs,
    });
    return { instance: mapRunToLegacyInstance(run) };
  },

  async getInstance(instanceId: string) {
    const run = await workflowRunsApi.get(instanceId);
    return mapRunToLegacyInstance(run);
  },

  async listInstances(
    workflowId?: string,
    status?: string,
    page = 1,
    pageSize = 20
  ) {
    const response = await workflowRunsApi.list(workflowId, status, page, pageSize);
    return {
      items: response.items.map(mapRunToLegacyInstance),
      total: response.total,
      page: response.page,
      page_size: response.page_size,
    };
  },

  async cancelInstance(instanceId: string) {
    await workflowRunsApi.cancel(instanceId);
  },

  async retryStep(_instanceId: string, _stepId: string) {
    // No direct equivalent in new system
    throw new Error('retryStep is not supported in prompt-based workflows');
  },

  async skipStep(_instanceId: string, _stepId: string) {
    // No direct equivalent in new system
    throw new Error('skipStep is not supported in prompt-based workflows');
  },

  async listVersions(workflowId: string) {
    const response = await workflowTemplatesApi.listVersions(workflowId);
    return { items: response.versions };
  },

  async getVersion(workflowId: string, version: number) {
    return workflowTemplatesApi.getVersion(workflowId, version);
  },

  async restoreVersion(workflowId: string, version: number) {
    return workflowTemplatesApi.rollback(workflowId, version);
  },

  async listTemplates(category?: string) {
    const industry = category as WorkflowIndustry | undefined;
    return workflowTemplatesApi.list(industry);
  },

  async getTemplate(templateId: string) {
    return workflowTemplatesApi.get(templateId);
  },

  async createFromTemplate(templateId: string, name: string) {
    const run = await workflowRunsApi.start({
      template_id: templateId,
      title: name,
    });
    return run;
  },

  async validate(_request: unknown) {
    return { valid: true, errors: [] };
  },

  getStreamUrl(instanceId: string): string {
    return workflowRunsApi.getStreamUrl(instanceId);
  },
};

// =============================================================================
// HELPERS
// =============================================================================

function mapTemplateToLegacyWorkflow(template: WorkflowTemplate) {
  return {
    id: template.template_id,
    name: template.name,
    description: template.description,
    status: template.status === 'active' ? 'published' : template.status,
    version: 1,
    steps: [],
    trigger: undefined,
    created_at: template.created_at,
    updated_at: template.updated_at,
  };
}

function mapRunToLegacyInstance(run: WorkflowRun) {
  return {
    id: run.run_id,
    workflow_id: run.template_id,
    workflow_version: 1,
    status: mapRunStatusToLegacy(run.status),
    started_at: run.started_at,
    completed_at: run.completed_at,
    step_results: {},
    error: run.error,
    current_step_id: undefined,
  };
}

function mapRunStatusToLegacy(status: string): 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' {
  switch (status) {
    case 'draft':
    case 'initializing':
      return 'pending';
    case 'in_progress':
    case 'awaiting_input':
      return 'running';
    case 'paused':
      return 'running';
    case 'completed':
      return 'completed';
    case 'cancelled':
      return 'cancelled';
    case 'failed':
      return 'failed';
    default:
      return 'pending';
  }
}
