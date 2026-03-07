/**
 * Cyrenza Automations API
 * 
 * Automation rules and scheduled tasks endpoints.
 * Backend: /v1/automations/*
 * 
 * Endpoints:
 *   GET,POST  /v1/automations                         - List/create automations
 *   POST      /v1/automations/parse                   - Parse natural language to automation
 *   GET,PATCH,DELETE /v1/automations/{automation_id}   - CRUD on individual automation
 *   POST      /v1/automations/{automation_id}/pause    - Pause automation
 *   POST      /v1/automations/{automation_id}/resume   - Resume automation
 *   POST      /v1/automations/{automation_id}/run      - Run automation manually
 *   GET       /v1/automations/{automation_id}/runs     - List automation runs
 */

import { get, post, patch, del } from './client';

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
   * Backend: PATCH /v1/automations/{automation_id}
   */
  async update(automationId: string, updates: Partial<Automation>): Promise<Automation> {
    return patch<Automation>(`/automations/${automationId}`, updates);
  },

  /**
   * Delete automation
   */
  async delete(automationId: string): Promise<void> {
    return del(`/automations/${automationId}`);
  },

  /**
   * Activate (resume) automation
   * Backend: POST /v1/automations/{automation_id}/resume
   */
  async activate(automationId: string): Promise<Automation> {
    return post<Automation>(`/automations/${automationId}/resume`, {});
  },

  /**
   * Pause automation
   * Backend: POST /v1/automations/{automation_id}/pause
   */
  async pause(automationId: string): Promise<Automation> {
    return post<Automation>(`/automations/${automationId}/pause`, {});
  },

  /**
   * Run automation manually
   * Backend: POST /v1/automations/{automation_id}/run
   */
  async run(automationId: string, triggerData?: Record<string, unknown>): Promise<AutomationRun> {
    return post<AutomationRun>(`/automations/${automationId}/run`, { trigger_data: triggerData });
  },

  /**
   * List automation runs
   * Backend: GET /v1/automations/{automation_id}/runs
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
   * Parse natural language into automation config
   * Backend: POST /v1/automations/parse
   * Body: { text: string (required), workspace_id?: string, context?: object }
   */
  async parse(text: string, workspaceId?: string, context?: Record<string, unknown>): Promise<{
    automation: Partial<Automation>;
    confidence: number;
  }> {
    return post('/automations/parse', {
      text,
      workspace_id: workspaceId,
      context: context || {},
    });
  },
};
