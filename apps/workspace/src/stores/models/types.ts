/**
 * Cyrenza Models Store Types
 */

// =============================================================================
// MODEL
// =============================================================================

export type ModelProvider = 'openai' | 'anthropic' | 'google' | 'mistral' | 'cohere' | 'local';
export type ModelCapability = 'chat' | 'completion' | 'embedding' | 'vision' | 'code' | 'function_calling';

export interface Model {
  model_id: string;
  provider: ModelProvider;
  name: string;
  display_name: string;
  description?: string;
  capabilities: ModelCapability[];
  context_window: number;
  max_output_tokens: number;
  pricing: ModelPricing;
  is_available: boolean;
  is_default?: boolean;
  metadata?: ModelMetadata;
}

export interface ModelPricing {
  input_per_1k_tokens: number;
  output_per_1k_tokens: number;
  currency: string;
}

export interface ModelMetadata {
  version?: string;
  release_date?: string;
  deprecated?: boolean;
  recommended_for?: string[];
}

// =============================================================================
// MODEL USAGE
// =============================================================================

export interface ModelUsage {
  model_id: string;
  period: string;
  input_tokens: number;
  output_tokens: number;
  total_cost: number;
  request_count: number;
}

// =============================================================================
// MODEL CONFIG
// =============================================================================

export interface ModelConfig {
  model_id: string;
  temperature: number;
  max_tokens: number;
  top_p: number;
  frequency_penalty: number;
  presence_penalty: number;
  stop_sequences?: string[];
}

// =============================================================================
// MODELS STORE
// =============================================================================

export interface ModelsState {
  // Models
  models: Map<string, Model>;
  modelsByProvider: Map<ModelProvider, Model[]>;

  // Selection
  selectedModelId: string | null;
  defaultModelId: string | null;

  // Config
  modelConfigs: Map<string, ModelConfig>;

  // Usage
  modelUsage: ModelUsage[];

  // Loading
  isLoading: boolean;
  error: string | null;
}

export interface ModelsActions {
  // Fetch actions
  fetchModels: () => Promise<void>;
  fetchModelUsage: () => Promise<void>;

  // Selection actions
  selectModel: (modelId: string | null) => void;
  setDefaultModel: (modelId: string) => void;

  // Config actions
  getModelConfig: (modelId: string) => ModelConfig;
  updateModelConfig: (modelId: string, config: Partial<ModelConfig>) => void;
  resetModelConfig: (modelId: string) => void;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type ModelsStore = ModelsState & ModelsActions;
