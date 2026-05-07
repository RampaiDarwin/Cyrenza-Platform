/**
 * Cyrenza Models API (v4)
 *
 * AI model listing with pricing and tier mappings.
 *
 *   GET /v1/models → { models[], tiers }
 */

import { get } from './client';

// =============================================================================
// TYPES
// =============================================================================

export interface Model {
  model_id: string;
  display_name: string;
  provider: string;
  context_window: number;
  max_output_tokens: number;
  input_price_per_m: number;
  output_price_per_m: number;
  supports_tools: boolean;
  supports_streaming: boolean;
  supports_thinking: boolean;
}

export interface ModelTiers {
  basic: string;
  standard: string;
  advanced: string;
  expert: string;
  frontier: string;
}

export interface ModelsResponse {
  models: Model[];
  tiers: ModelTiers;
}

// Legacy compat types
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

// =============================================================================
// API
// =============================================================================

export const modelsApi = {
  /**
   * List available models with pricing and tier mappings.
   * GET /models → { models[], tiers }
   */
  async list(): Promise<ModelsResponse> {
    return get<ModelsResponse>('/models');
  },

  /**
   * Get a single model by ID (client-side filter from list).
   */
  async get(modelId: string): Promise<Model> {
    const { models } = await this.list();
    const model = models.find(m => m.model_id === modelId);
    if (!model) throw new Error(`Model ${modelId} not found`);
    return model;
  },

  /**
   * Get tier mappings (convenience).
   */
  async getTiers(): Promise<ModelTiers> {
    const { tiers } = await this.list();
    return tiers;
  },

  // =========================================================================
  // STUBBED (not available in v4)
  // =========================================================================

  async getConfig(): Promise<ModelConfig> {
    console.warn('[v4] models.getConfig not available');
    throw new Error('[v4] getConfig endpoint removed');
  },

  async updateConfig(_config: Partial<ModelConfig>): Promise<ModelConfig> {
    console.warn('[v4] models.updateConfig not available');
    throw new Error('[v4] updateConfig endpoint removed');
  },

  async getUsage(
    _period: 'day' | 'week' | 'month' = 'month'
  ): Promise<{ usage: ModelUsage[] }> {
    console.warn('[v4] models.getUsage not available');
    return { usage: [] };
  },
};
