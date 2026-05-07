/**
 * Cyrenza Triggers API
 *
 * Webhook and event trigger management endpoints.
 * Backend: /v1/workflows/triggers/*
 *
 * [v4] All endpoints stubbed — not available in v4 backend.
 */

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
  type: 'workflow' | 'agent';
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
  async list(
    _type?: string,
    _status?: string,
    _page = 1,
    _pageSize = 20
  ): Promise<{ items: Trigger[]; total: number; has_more: boolean }> {
    console.warn('[v4] triggers.list not available');
    return { items: [], total: 0, has_more: false };
  },

  async get(_triggerId: string): Promise<Trigger> {
    console.warn('[v4] triggers.get not available');
    throw new Error('[v4] get endpoint removed');
  },

  async create(_data: {
    name: string;
    type: Trigger['type'];
    config: TriggerConfig;
    target: TriggerTarget;
  }): Promise<Trigger> {
    console.warn('[v4] triggers.create not available');
    throw new Error('[v4] create endpoint removed');
  },

  async update(_triggerId: string, _updates: Partial<Trigger>): Promise<Trigger> {
    console.warn('[v4] triggers.update not available');
    throw new Error('[v4] update endpoint removed');
  },

  async delete(_triggerId: string): Promise<void> {
    console.warn('[v4] triggers.delete not available');
    throw new Error('[v4] delete endpoint removed');
  },

  async activate(_triggerId: string): Promise<Trigger> {
    console.warn('[v4] triggers.activate not available');
    throw new Error('[v4] activate endpoint removed');
  },

  async deactivate(_triggerId: string): Promise<Trigger> {
    console.warn('[v4] triggers.deactivate not available');
    throw new Error('[v4] deactivate endpoint removed');
  },

  async test(_triggerId: string, _testPayload?: Record<string, unknown>): Promise<TriggerExecution> {
    console.warn('[v4] triggers.test not available');
    throw new Error('[v4] test endpoint removed');
  },

  /** @deprecated Configure webhook secret via update() instead */
  async regenerateSecret(_triggerId: string): Promise<{ webhook_secret: string }> {
    console.warn('[v4] triggers.regenerateSecret not available');
    throw new Error('[v4] regenerateSecret endpoint removed');
  },

  async listExecutions(
    _triggerId: string,
    _status?: string,
    _page = 1,
    _pageSize = 20
  ): Promise<{ items: TriggerExecution[]; total: number; has_more: boolean }> {
    console.warn('[v4] triggers.listExecutions not available');
    return { items: [], total: 0, has_more: false };
  },

  async getExecution(_triggerId: string, _executionId: string): Promise<TriggerExecution> {
    console.warn('[v4] triggers.getExecution not available');
    throw new Error('[v4] getExecution endpoint removed');
  },

  async listEventTypes(): Promise<{
    event_types: Array<{
      type: string;
      description: string;
      payload_schema?: Record<string, unknown>;
    }>;
  }> {
    console.warn('[v4] triggers.listEventTypes not available');
    return { event_types: [] };
  },
};
