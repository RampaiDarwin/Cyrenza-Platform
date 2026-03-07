/**
 * Cyrenza Automations API
 * 
 * Automation rules and scheduled tasks endpoints.
 * 
 * WARNING: The backend does NOT have a /v1/automations module.
 * Automations are currently handled through the Workflows + Triggers system:
 *   - /v1/workflows/templates (workflow definitions)
 *   - /v1/workflows/runs (workflow executions)
 *   - /v1/workflows/triggers (event/schedule triggers)
 * 
 * These endpoints will all return 404 against the current backend.
 * Use the workflows API and triggers API instead.
 * 
 * @see workflows.ts for workflow management
 * @see triggers.ts for trigger/schedule management
 */

import { get, post, put, del } from './client';

export interface Automation {
  id: string;
  name: string;
  description?: string;
  trigger: AutomationTrigger;
  actions: AutomationAction[];
  conditions?: AutomationCondition[];
  status: 'active' | 'paused' | 'draft';
  last_run_at?: string;
  next_run_at?: string;
  run_count: number;
  created_at: string;
  updated_at: string;
}

export interface AutomationTrigger {
  type: 'schedule' | 'webhook' | 'event' | 'file_upload' | 'form_submit';
  config: Record<string, unknown>;
}

export interface AutomationAction {
  id: string;
  type: 'agent_execute' | 'webhook' | 'email' | 'notification' | 'workflow';
  config: Record<string, unknown>;
  order: number;
}

export interface AutomationCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: unknown;
}

export interface AutomationRun {
  id: string;
  automation_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  trigger_data?: Record<string, unknown>;
  results?: Record<string, unknown>;
  error?: string;
  started_at: string;
  completed_at?: string;
}

export const automationsApi = {
  /**
   * List automations
   */
  async list(
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<{ items: Automation[]; total: number; has_more: boolean }> {
    return get('/automations', { status, page, page_size: pageSize });
  },

  /**
   * Get automation by ID
   */
  async get(automationId: string): Promise<Automation> {
    return get<Automation>(`/automations/${automationId}`);
  },

  /**
   * Create automation
   */
  async create(data: {
    name: string;
    description?: string;
    trigger: AutomationTrigger;
    actions: Omit<AutomationAction, 'id'>[];
    conditions?: AutomationCondition[];
  }): Promise<Automation> {
    return post<Automation>('/automations', data);
  },

  /**
   * Update automation
   */
  async update(automationId: string, updates: Partial<Automation>): Promise<Automation> {
    return put<Automation>(`/automations/${automationId}`, updates);
  },

  /**
   * Delete automation
   */
  async delete(automationId: string): Promise<void> {
    return del(`/automations/${automationId}`);
  },

  /**
   * Activate automation
   */
  async activate(automationId: string): Promise<Automation> {
    return post<Automation>(`/automations/${automationId}/activate`, {});
  },

  /**
   * Pause automation
   */
  async pause(automationId: string): Promise<Automation> {
    return post<Automation>(`/automations/${automationId}/pause`, {});
  },

  /**
   * Run automation manually
   */
  async run(automationId: string, triggerData?: Record<string, unknown>): Promise<AutomationRun> {
    return post<AutomationRun>(`/automations/${automationId}/run`, { trigger_data: triggerData });
  },

  /**
   * List automation runs
   */
  async listRuns(
    automationId: string,
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<{ items: AutomationRun[]; total: number; has_more: boolean }> {
    return get(`/automations/${automationId}/runs`, { status, page, page_size: pageSize });
  },

  /**
   * Get run details
   */
  async getRun(automationId: string, runId: string): Promise<AutomationRun> {
    return get<AutomationRun>(`/automations/${automationId}/runs/${runId}`);
  },

  /**
   * Test automation (dry run)
   */
  async test(automationId: string, testData?: Record<string, unknown>): Promise<{
    success: boolean;
    preview: Record<string, unknown>;
    errors?: string[];
  }> {
    return post(`/automations/${automationId}/test`, { test_data: testData });
  },
};
