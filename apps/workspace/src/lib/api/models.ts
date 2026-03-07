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
   */
  async list(
    provider?: string,
    type?: string
  ): Promise<{ models: Model[] }> {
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
   * NOTE: Backend does NOT have /models/config.
   * Returns default config from the models list.
   */
  async getConfig(): Promise<ModelConfig> {
    const { models } = await this.list();
    const defaultModel = models[0];
    return {
      model_id: defaultModel?.id || '',
      temperature: 0.7,
      max_tokens: 4096,
    };
  },

  /**
   * Update default model config
   * NOTE: Backend does NOT have POST /models/config.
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
};
