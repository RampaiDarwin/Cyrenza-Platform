/**
 * Cyrenza Triggers API
 * 
 * Webhook and event trigger management endpoints.
 * Backend: /v1/workflows/triggers/*
 */

import { get, post, put, del } from './client';

export interface Trigger {
  id: string;
  name: string;
  type: 'webhook' | 'schedule' | 'event';
  status: 'active' | 'inactive';
  config: TriggerConfig;
  target: TriggerTarget;
  created_at: string;
  updated_at: string;
  last_triggered_at?: string;
}

export interface TriggerConfig {
  // Webhook config
  webhook_url?: string;
  webhook_secret?: string;
  
  // Schedule config
  cron?: string;
  timezone?: string;
  
  // Event config
  event_type?: string;
  filters?: Record<string, unknown>;
}

export interface TriggerTarget {
  type: 'workflow' | 'automation' | 'agent';
  id: string;
  inputs_mapping?: Record<string, string>;
}

export interface TriggerExecution {
  id: string;
  trigger_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  payload?: Record<string, unknown>;
  result?: Record<string, unknown>;
  error?: string;
  executed_at: string;
  completed_at?: string;
}

export const triggersApi = {
  /**
   * List triggers
   */
  async list(
    type?: string,
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<{ items: Trigger[]; total: number; has_more: boolean }> {
    return get('/workflows/triggers', { type, status, page, page_size: pageSize });
  },

  /**
   * Get trigger by ID
   */
  async get(triggerId: string): Promise<Trigger> {
    return get<Trigger>(`/workflows/triggers/${triggerId}`);
  },

  /**
   * Create trigger
   */
  async create(data: {
    name: string;
    type: Trigger['type'];
    config: TriggerConfig;
    target: TriggerTarget;
  }): Promise<Trigger> {
    return post<Trigger>('/workflows/triggers', data);
  },

  /**
   * Update trigger
   */
  async update(triggerId: string, updates: Partial<Trigger>): Promise<Trigger> {
    return put<Trigger>(`/workflows/triggers/${triggerId}`, updates);
  },

  /**
   * Delete trigger
   */
  async delete(triggerId: string): Promise<void> {
    return del(`/workflows/triggers/${triggerId}`);
  },

  /**
   * Activate trigger
   * Backend: POST /v1/workflows/triggers/{id}/resume
   */
  async activate(triggerId: string): Promise<Trigger> {
    return post<Trigger>(`/workflows/triggers/${triggerId}/resume`, {});
  },

  /**
   * Deactivate trigger
   * Backend: POST /v1/workflows/triggers/{id}/pause
   */
  async deactivate(triggerId: string): Promise<Trigger> {
    return post<Trigger>(`/workflows/triggers/${triggerId}/pause`, {});
  },

  /**
   * Test trigger manually
   */
  async test(triggerId: string, testPayload?: Record<string, unknown>): Promise<TriggerExecution> {
    return post<TriggerExecution>(`/workflows/triggers/${triggerId}/test`, { payload: testPayload });
  },

  /**
   * Regenerate webhook secret
   * NOTE: Backend doesn't have this endpoint. Webhook secrets
   * are configured when creating/updating the trigger.
   * @deprecated Configure webhook secret via update() instead
   */
  async regenerateSecret(_triggerId: string): Promise<{ webhook_secret: string }> {
    throw new Error('Regenerate secret is not supported. Update the trigger configuration instead.');
  },

  /**
   * List trigger executions (logs)
   * Backend: GET /v1/workflows/triggers/{id}/logs
   */
  async listExecutions(
    triggerId: string,
    status?: string,
    page = 1,
    pageSize = 20
  ): Promise<{ items: TriggerExecution[]; total: number; has_more: boolean }> {
    return get(`/workflows/triggers/${triggerId}/logs`, { status, page, page_size: pageSize });
  },

  /**
   * Get execution details
   */
  async getExecution(triggerId: string, executionId: string): Promise<TriggerExecution> {
    return get<TriggerExecution>(`/workflows/triggers/${triggerId}/executions/${executionId}`);
  },

  /**
   * Get available event types
   */
  async listEventTypes(): Promise<{
    event_types: Array<{
      type: string;
      description: string;
      payload_schema?: Record<string, unknown>;
    }>;
  }> {
    return get('/workflows/triggers/event-types');
  },
};
