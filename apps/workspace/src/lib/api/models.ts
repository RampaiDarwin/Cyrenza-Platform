/**
 * Cyrenza Models API
 * 
 * AI model configuration and management endpoints.
 */

import { get, post } from './client';

export interface Model {
  id: string;
  name: string;
  provider: 'openai' | 'anthropic' | 'google' | 'azure' | 'custom';
  type: 'chat' | 'embedding' | 'image' | 'audio';
  capabilities: string[];
  context_window: number;
  pricing: {
    input_per_1k: number;
    output_per_1k: number;
  };
  status: 'available' | 'deprecated' | 'beta';
  description?: string;
}

export interface ModelConfig {
  model_id: string;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stop_sequences?: string[];
}

export interface ModelUsage {
  model_id: string;
  requests: number;
  input_tokens: number;
  output_tokens: number;
  cost: number;
  period: string;
}

export const modelsApi = {
  /**
   * List available models
   * Backend: GET /v1/models/models
   * Returns { models: [...], total, providers, tiers }
   */
  async list(
    provider?: string,
    type?: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ): Promise<{ models: any[] }> {
    return get('/models/models', { provider, type });
  },

  /**
   * Get model by ID
   * Backend: GET /v1/models/models/{model_id}
   */
  async get(modelId: string): Promise<Model> {
    return get<Model>(`/models/models/${modelId}`);
  },

  /**
   * Get default model config for workspace
   * Backend: GET /v1/models/models/config
   */
  async getConfig(): Promise<ModelConfig> {
    return get<ModelConfig>('/models/models/config');
  },

  /**
   * Update default model config
   * NOTE: Backend only supports GET /models/models/config (read-only).
   * Model config is managed per-request, not as workspace-level settings.
   * @deprecated Configure model settings per chat message instead
   */
  async updateConfig(config: Partial<ModelConfig>): Promise<ModelConfig> {
    return {
      model_id: config.model_id || '',
      temperature: config.temperature || 0.7,
      max_tokens: config.max_tokens || 4096,
      ...config,
    };
  },

  /**
   * Get model usage statistics
   * Backend: GET /v1/models/models/stats/summary
   */
  async getUsage(
    period: 'day' | 'week' | 'month' = 'month'
  ): Promise<{ usage: ModelUsage[] }> {
    return get('/models/models/stats/summary', { period });
  },

  /**
   * Test model with a prompt
   * Backend: POST /v1/models/models/validate
   */
  async test(modelId: string, prompt: string, config?: Partial<ModelConfig>): Promise<{
    response: string;
    tokens: { input: number; output: number };
    latency_ms: number;
  }> {
    return post('/models/models/validate', { model_id: modelId, prompt, ...config });
  },

  /**
   * List providers
   * Backend: GET /v1/models/models/providers
   */
  async listProviders(): Promise<{
    providers: Array<{
      id: string;
      name: string;
      description: string;
      models_count: number;
      status: 'available' | 'coming_soon';
    }>;
  }> {
    return get('/models/models/providers');
  },

  /**
   * Get recommended model for use case
   * Backend: GET /v1/models/models/suggestions
   */
  async recommend(useCase: 'chat' | 'analysis' | 'coding' | 'creative'): Promise<{
    recommended: Model;
    alternatives: Model[];
  }> {
    return get('/models/models/suggestions', { use_case: useCase });
  },

  // =========================================================================
  // SYNC MANAGEMENT
  // =========================================================================

  /**
   * Sync models from providers
   * Backend: POST /v1/models/models/sync
   */
  async sync(): Promise<{ status: string }> {
    return post('/models/models/sync', {});
  },

  /**
   * Get sync status
   * Backend: GET /v1/models/models/sync/status
   */
  async getSyncStatus(): Promise<{ status: string; last_sync_at?: string }> {
    return get('/models/models/sync/status');
  },

  /**
   * Get sync history
   * Backend: GET /v1/models/models/sync/history
   */
  async getSyncHistory(): Promise<{ history: Array<{ synced_at: string; status: string; models_added: number }> }> {
    return get('/models/models/sync/history');
  },

  /**
   * Trigger manual sync
   * Backend: POST /v1/models/models/sync/trigger
   */
  async triggerSync(): Promise<{ status: string }> {
    return post('/models/models/sync/trigger', {});
  },
};
