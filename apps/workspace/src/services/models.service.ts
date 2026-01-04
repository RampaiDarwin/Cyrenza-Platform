/**
 * Models Service
 * 
 * Handles AI model information and availability
 * Implements the Cyrenza API contract for models endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface ModelAPI {
  model_id: string;
  provider: string;
  name: string;
  context_window: number;
  max_output_tokens?: number;
  capabilities: string[];
  pricing?: {
    input_per_1m: number;
    output_per_1m: number;
  };
}

interface ModelsResponse {
  models: ModelAPI[];
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface Model {
  id: string;
  provider: string;
  name: string;
  contextWindow: number;
  maxOutputTokens?: number;
  capabilities: string[];
  pricing?: {
    inputPer1M: number;
    outputPer1M: number;
  };
}

// ============================================================================
// Mappers
// ============================================================================

const mapModelFromAPI = (model: ModelAPI): Model => ({
  id: model.model_id,
  provider: model.provider,
  name: model.name,
  contextWindow: model.context_window,
  maxOutputTokens: model.max_output_tokens,
  capabilities: model.capabilities,
  pricing: model.pricing ? {
    inputPer1M: model.pricing.input_per_1m,
    outputPer1M: model.pricing.output_per_1m
  } : undefined
});

// ============================================================================
// Service
// ============================================================================

export const modelsService = {
  /**
   * List all available models
   * GET /models
   */
  async listModels(): Promise<Model[]> {
    const response = await apiClient.get<ModelsResponse>('/models');
    return response.models.map(mapModelFromAPI);
  },

  /**
   * Get a specific model by ID
   * GET /models/{model_id}
   */
  async getModel(modelId: string): Promise<Model> {
    const response = await apiClient.get<ModelAPI>(`/models/${modelId}`);
    return mapModelFromAPI(response);
  }
};
