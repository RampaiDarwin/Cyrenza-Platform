/**
 * Multi-Agent Service - Coordinate Multiple AI Employees
 * 
 * Enable multiple AI employees to work together on complex tasks.
 * Supports sequential, parallel, and collaborative coordination strategies.
 * 
 * Pattern: POST /api/v1/service/multi-agent
 * 
 * @module multi-agent.service
 * @version 1.0.0
 */

import { callService } from './unified-service';

// ==================== TYPES ====================

/**
 * Coordination strategies for multi-agent workflows
 */
export type CoordinationStrategy = 'sequential' | 'parallel' | 'collaborative';

/**
 * Multi-agent workflow status
 */
export type WorkflowStatus = 'draft' | 'active' | 'paused' | 'completed' | 'failed' | 'cancelled';

/**
 * Agent role in workflow
 */
export interface AgentRole {
  agent_id: string;
  role: string; // e.g., "analyzer", "validator", "executor"
  order?: number; // For sequential workflows
  dependencies?: string[]; // Agent IDs this agent depends on
}

/**
 * Multi-agent workflow definition
 */
export interface MultiAgentWorkflow {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  coordination_strategy: CoordinationStrategy;
  agents: AgentRole[];
  task_config: {
    task_type: string;
    description: string;
    context?: Record<string, any>;
  };
  options?: {
    timeout?: number; // Seconds
    fail_on_single_agent_error?: boolean;
    require_all_agents?: boolean;
    auto_retry?: boolean;
    max_retries?: number;
  };
  status: WorkflowStatus;
  created_at: string;
  updated_at: string;
  created_by: string;
}

/**
 * Workflow execution instance
 */
export interface WorkflowExecution {
  execution_id: string;
  workflow_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled' | 'paused';
  progress: number; // 0-100
  current_agent?: string; // Currently executing agent
  agent_statuses: Record<string, {
    status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
    progress: number;
    started_at?: string;
    completed_at?: string;
    output?: any;
    error?: string;
  }>;
  started_at: string;
  completed_at?: string;
  estimated_completion?: string;
  result?: any;
  error?: string;
}

/**
 * Create workflow request
 */
export interface CreateWorkflowRequest {
  workspace_id: string;
  name: string;
  description?: string;
  coordination_strategy: CoordinationStrategy;
  agents: AgentRole[];
  task_config: {
    task_type: string;
    description: string;
    context?: Record<string, any>;
  };
  options?: MultiAgentWorkflow['options'];
}

/**
 * Update workflow request
 */
export interface UpdateWorkflowRequest {
  name?: string;
  description?: string;
  agents?: AgentRole[];
  task_config?: Partial<MultiAgentWorkflow['task_config']>;
  options?: Partial<MultiAgentWorkflow['options']>;
  status?: WorkflowStatus;
}

/**
 * Execute workflow request
 */
export interface ExecuteWorkflowRequest {
  workflow_id: string;
  input_data?: Record<string, any>;
  override_agents?: string[]; // Override agent list for this execution
  priority?: 'low' | 'normal' | 'high' | 'urgent';
}

/**
 * Workflow list filters
 */
export interface WorkflowListFilters {
  workspace_id?: string;
  status?: WorkflowStatus;
  coordination_strategy?: CoordinationStrategy;
  agent_id?: string; // Filter by workflows containing this agent
  created_by?: string;
  search?: string;
}

// ==================== SERVICE ====================

/**
 * Multi-Agent Service
 * 
 * Coordinate multiple AI employees to work together on complex tasks.
 */
export const multiAgentService = {
  // ==================== Workflow Management ====================

  /**
   * Create a new multi-agent workflow
   * 
   * @param request - Workflow configuration
   * @returns Created workflow
   * 
   * @example
   * ```typescript
   * // Sequential workflow: Agent 1 → Agent 2 → Agent 3
   * const workflow = await multiAgentService.createWorkflow({
   *   workspace_id: 'ws_123',
   *   name: 'Invoice Processing Pipeline',
   *   coordination_strategy: 'sequential',
   *   agents: [
   *     { agent_id: 'cy_document_analyst_001', role: 'parser', order: 1 },
   *     { agent_id: 'cy_financial_analyst_001', role: 'validator', order: 2 },
   *     { agent_id: 'cy_compliance_officer_001', role: 'approver', order: 3 }
   *   ],
   *   task_config: {
   *     task_type: 'invoice_processing',
   *     description: 'Parse, validate, and approve invoices'
   *   }
   * });
   * 
   * // Parallel workflow: All agents work simultaneously
   * const parallelWorkflow = await multiAgentService.createWorkflow({
   *   workspace_id: 'ws_123',
   *   name: 'Market Research Analysis',
   *   coordination_strategy: 'parallel',
   *   agents: [
   *     { agent_id: 'cy_market_analyst_001', role: 'market_trends' },
   *     { agent_id: 'cy_financial_analyst_001', role: 'financial_analysis' },
   *     { agent_id: 'cy_risk_analyst_001', role: 'risk_assessment' }
   *   ],
   *   task_config: {
   *     task_type: 'market_research',
   *     description: 'Comprehensive market analysis'
   *   }
   * });
   * 
   * // Collaborative workflow: Agents work together, sharing context
   * const collabWorkflow = await multiAgentService.createWorkflow({
   *   workspace_id: 'ws_123',
   *   name: 'Contract Negotiation',
   *   coordination_strategy: 'collaborative',
   *   agents: [
   *     { agent_id: 'cy_legal_counsel_001', role: 'legal_review' },
   *     { agent_id: 'cy_financial_analyst_001', role: 'financial_terms' },
   *     { agent_id: 'cy_strategy_consultant_001', role: 'negotiation_strategy' }
   *   ],
   *   task_config: {
   *     task_type: 'contract_negotiation',
   *     description: 'Review and negotiate contract terms'
   *   }
   * });
   * ```
   */
  async createWorkflow(request: CreateWorkflowRequest): Promise<MultiAgentWorkflow | null> {
    try {
      const response = await callService<CreateWorkflowRequest, { workflow: MultiAgentWorkflow }>(
        'multi-agent',
        'create_workflow',
        request
      );
      return response.data?.workflow || null;
    } catch (error) {
      console.error('[MultiAgent] Failed to create workflow:', error);
      return null;
    }
  },

  /**
   * Get workflow details
   * 
   * @param workflow_id - Workflow identifier
   * @returns Workflow details
   */
  async getWorkflow(workflow_id: string): Promise<MultiAgentWorkflow | null> {
    try {
      const response = await callService<{ workflow_id: string }, { workflow: MultiAgentWorkflow }>(
        'multi-agent',
        'get_workflow',
        { workflow_id }
      );
      return response.data?.workflow || null;
    } catch (error) {
      console.error('[MultiAgent] Failed to get workflow:', error);
      return null;
    }
  },

  /**
   * Update workflow configuration
   * 
   * @param workflow_id - Workflow identifier
   * @param updates - Fields to update
   * @returns Updated workflow
   */
  async updateWorkflow(
    workflow_id: string,
    updates: UpdateWorkflowRequest
  ): Promise<MultiAgentWorkflow | null> {
    try {
      const response = await callService<
        { workflow_id: string } & UpdateWorkflowRequest,
        { workflow: MultiAgentWorkflow }
      >(
        'multi-agent',
        'update_workflow',
        { workflow_id, ...updates }
      );
      return response.data?.workflow || null;
    } catch (error) {
      console.error('[MultiAgent] Failed to update workflow:', error);
      return null;
    }
  },

  /**
   * Delete workflow
   * 
   * @param workflow_id - Workflow identifier
   * @returns Success status
   */
  async deleteWorkflow(workflow_id: string): Promise<boolean> {
    try {
      const response = await callService<{ workflow_id: string }, { success: boolean }>(
        'multi-agent',
        'delete_workflow',
        { workflow_id }
      );
      return response.data?.success || false;
    } catch (error) {
      console.error('[MultiAgent] Failed to delete workflow:', error);
      return false;
    }
  },

  /**
   * List workflows with filters
   * 
   * @param filters - Optional filters
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 20)
   * @returns List of workflows
   */
  async listWorkflows(
    filters?: WorkflowListFilters,
    page = 1,
    limit = 20
  ): Promise<{ workflows: MultiAgentWorkflow[]; total: number; page: number; pages: number }> {
    try {
      const response = await callService<
        WorkflowListFilters,
        { workflows: MultiAgentWorkflow[]; total: number; page: number; pages: number }
      >(
        'multi-agent',
        {
          action: 'list_workflows',
          data: filters || {},
          options: { page, limit }
        }
      );
      return response.data || { workflows: [], total: 0, page: 1, pages: 0 };
    } catch (error) {
      console.error('[MultiAgent] Failed to list workflows:', error);
      return { workflows: [], total: 0, page: 1, pages: 0 };
    }
  },

  // ==================== Workflow Execution ====================

  /**
   * Execute a workflow
   * 
   * Starts execution of a multi-agent workflow. Returns immediately with execution ID.
   * Use getWorkflowStatus() to monitor progress.
   * 
   * @param request - Execution parameters
   * @returns Execution details
   * 
   * @example
   * ```typescript
   * // Execute workflow
   * const execution = await multiAgentService.executeWorkflow({
   *   workflow_id: 'wf_123',
   *   input_data: {
   *     document_id: 'doc_456',
   *     urgency: 'high'
   *   },
   *   priority: 'high'
   * });
   * 
   * console.log('Execution ID:', execution.execution_id);
   * 
   * // Monitor progress
   * const interval = setInterval(async () => {
   *   const status = await multiAgentService.getWorkflowStatus(execution.execution_id);
   *   console.log(`Progress: ${status.progress}%`);
   *   
   *   if (status.status === 'completed') {
   *     clearInterval(interval);
   *     console.log('Result:', status.result);
   *   }
   * }, 2000);
   * ```
   */
  async executeWorkflow(request: ExecuteWorkflowRequest): Promise<WorkflowExecution | null> {
    try {
      const response = await callService<ExecuteWorkflowRequest, { execution: WorkflowExecution }>(
        'multi-agent',
        'execute_workflow',
        request
      );
      return response.data?.execution || null;
    } catch (error) {
      console.error('[MultiAgent] Failed to execute workflow:', error);
      return null;
    }
  },

  /**
   * Get workflow execution status
   * 
   * Monitor the progress of a running workflow. Shows status for each agent.
   * 
   * @param execution_id - Execution identifier
   * @returns Execution status with agent progress
   * 
   * @example
   * ```typescript
   * const status = await multiAgentService.getWorkflowStatus('exec_789');
   * 
   * console.log('Overall progress:', status.progress + '%');
   * console.log('Current agent:', status.current_agent);
   * 
   * // Check individual agent statuses
   * Object.entries(status.agent_statuses).forEach(([agentId, agentStatus]) => {
   *   console.log(`Agent ${agentId}: ${agentStatus.status} (${agentStatus.progress}%)`);
   *   if (agentStatus.output) {
   *     console.log('Output:', agentStatus.output);
   *   }
   * });
   * ```
   */
  async getWorkflowStatus(execution_id: string): Promise<WorkflowExecution | null> {
    try {
      const response = await callService<{ execution_id: string }, { execution: WorkflowExecution }>(
        'multi-agent',
        'get_workflow_status',
        { execution_id }
      );
      return response.data?.execution || null;
    } catch (error) {
      console.error('[MultiAgent] Failed to get workflow status:', error);
      return null;
    }
  },

  /**
   * Cancel a running workflow execution
   * 
   * Stops all running agents and marks execution as cancelled.
   * 
   * @param execution_id - Execution identifier
   * @returns Success status
   * 
   * @example
   * ```typescript
   * const cancelled = await multiAgentService.cancelWorkflow('exec_789');
   * if (cancelled) {
   *   console.log('Workflow cancelled successfully');
   * }
   * ```
   */
  async cancelWorkflow(execution_id: string): Promise<boolean> {
    try {
      const response = await callService<{ execution_id: string }, { success: boolean }>(
        'multi-agent',
        'cancel_workflow',
        { execution_id }
      );
      return response.data?.success || false;
    } catch (error) {
      console.error('[MultiAgent] Failed to cancel workflow:', error);
      return false;
    }
  },

  /**
   * Pause workflow execution
   * 
   * Pauses execution after current agent completes. Can be resumed later.
   * 
   * @param execution_id - Execution identifier
   * @returns Success status
   */
  async pauseWorkflow(execution_id: string): Promise<boolean> {
    try {
      const response = await callService<{ execution_id: string }, { success: boolean }>(
        'multi-agent',
        'pause_workflow',
        { execution_id }
      );
      return response.data?.success || false;
    } catch (error) {
      console.error('[MultiAgent] Failed to pause workflow:', error);
      return false;
    }
  },

  /**
   * Resume paused workflow
   * 
   * Continues execution from where it was paused.
   * 
   * @param execution_id - Execution identifier
   * @returns Success status
   */
  async resumeWorkflow(execution_id: string): Promise<boolean> {
    try {
      const response = await callService<{ execution_id: string }, { success: boolean }>(
        'multi-agent',
        'resume_workflow',
        { execution_id }
      );
      return response.data?.success || false;
    } catch (error) {
      console.error('[MultiAgent] Failed to resume workflow:', error);
      return false;
    }
  },

  /**
   * List workflow executions
   * 
   * @param workflow_id - Optional workflow ID to filter by
   * @param status - Optional status filter
   * @param page - Page number
   * @param limit - Items per page
   * @returns List of executions
   */
  async listExecutions(
    workflow_id?: string,
    status?: WorkflowExecution['status'],
    page = 1,
    limit = 20
  ): Promise<{ executions: WorkflowExecution[]; total: number; page: number; pages: number }> {
    try {
      const response = await callService<
        { workflow_id?: string; status?: string },
        { executions: WorkflowExecution[]; total: number; page: number; pages: number }
      >(
        'multi-agent',
        {
          action: 'list_executions',
          data: { workflow_id, status },
          options: { page, limit }
        }
      );
      return response.data || { executions: [], total: 0, page: 1, pages: 0 };
    } catch (error) {
      console.error('[MultiAgent] Failed to list executions:', error);
      return { executions: [], total: 0, page: 1, pages: 0 };
    }
  },

  // ==================== Utility Methods ====================

  /**
   * Validate workflow configuration
   * 
   * Checks if workflow configuration is valid before creating.
   * 
   * @param config - Workflow configuration
   * @returns Validation result with errors if any
   */
  async validateWorkflow(config: CreateWorkflowRequest): Promise<{
    valid: boolean;
    errors?: string[];
  }> {
    try {
      const response = await callService<
        CreateWorkflowRequest,
        { valid: boolean; errors?: string[] }
      >(
        'multi-agent',
        'validate_workflow',
        config
      );
      return response.data || { valid: false, errors: ['Validation failed'] };
    } catch (error) {
      console.error('[MultiAgent] Failed to validate workflow:', error);
      return { valid: false, errors: ['Validation error'] };
    }
  },

  /**
   * Get workflow execution history
   * 
   * @param workflow_id - Workflow identifier
   * @param limit - Number of executions to retrieve
   * @returns Recent executions
   */
  async getWorkflowHistory(
    workflow_id: string,
    limit = 10
  ): Promise<WorkflowExecution[]> {
    try {
      const response = await callService<
        { workflow_id: string },
        { executions: WorkflowExecution[] }
      >(
        'multi-agent',
        {
          action: 'get_workflow_history',
          data: { workflow_id },
          options: { limit }
        }
      );
      return response.data?.executions || [];
    } catch (error) {
      console.error('[MultiAgent] Failed to get workflow history:', error);
      return [];
    }
  },

  /**
   * Clone an existing workflow
   * 
   * Creates a copy of a workflow with a new name.
   * 
   * @param workflow_id - Workflow to clone
   * @param new_name - Name for the cloned workflow
   * @returns Cloned workflow
   */
  async cloneWorkflow(
    workflow_id: string,
    new_name: string
  ): Promise<MultiAgentWorkflow | null> {
    try {
      const response = await callService<
        { workflow_id: string; new_name: string },
        { workflow: MultiAgentWorkflow }
      >(
        'multi-agent',
        'clone_workflow',
        { workflow_id, new_name }
      );
      return response.data?.workflow || null;
    } catch (error) {
      console.error('[MultiAgent] Failed to clone workflow:', error);
      return null;
    }
  },
};

export default multiAgentService;
