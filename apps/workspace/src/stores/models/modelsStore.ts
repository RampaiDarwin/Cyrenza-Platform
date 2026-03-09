/**
 * Cyrenza Models Store
 *
 * Manages AI models and their configurations.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { modelsApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  ModelsStore,
  ModelsState,
  Model,
  ModelProvider,
  ModelCapability,
  ModelConfig,
  ModelUsage,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: ModelsState = {
  models: new Map(),
  modelsByProvider: new Map(),
  selectedModelId: null,
  defaultModelId: null,
  modelConfigs: new Map(),
  modelUsage: [],
  isLoading: false,
  error: null,
};

// =============================================================================
// HELPERS
// =============================================================================

function getDefaultConfig(model: Model): ModelConfig {
  return {
    model_id: model.model_id,
    temperature: 0.7,
    max_tokens: Math.min(4096, model.max_output_tokens),
    top_p: 1,
    frequency_penalty: 0,
    presence_penalty: 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapApiModel(apiModel: any): Model {
  // Backend returns: model_id, display_name, provider, capabilities[], 
  // limits.context_window, limits.max_output_tokens, pricing.input_cost_per_1m,
  // pricing.output_cost_per_1m, status ('available'|'preview'), description, etc.
  // Legacy format uses: id, name, type, context_window, pricing.input_per_1k
  const modelId = apiModel.model_id || apiModel.id || '';
  const provider = apiModel.provider || 'custom';
  const name = apiModel.display_name || apiModel.name || modelId;
  const contextWindow = apiModel.limits?.context_window || apiModel.context_window || 128000;
  const maxOutput = apiModel.limits?.max_output_tokens || apiModel.max_output_tokens || Math.floor(contextWindow / 4);
  const status = apiModel.status || 'available';
  
  // Normalize pricing — backend uses per-1M, legacy uses per-1K
  const inputCost = apiModel.pricing?.input_cost_per_1m != null
    ? apiModel.pricing.input_cost_per_1m / 1000
    : apiModel.pricing?.input_per_1k ?? 0;
  const outputCost = apiModel.pricing?.output_cost_per_1m != null
    ? apiModel.pricing.output_cost_per_1m / 1000
    : apiModel.pricing?.output_per_1k ?? 0;

  return {
    model_id: modelId,
    provider: provider as ModelProvider,
    name,
    display_name: name,
    description: apiModel.description,
    capabilities: (apiModel.capabilities || ['chat']) as ModelCapability[],
    context_window: contextWindow,
    max_output_tokens: maxOutput,
    pricing: {
      input_per_1k_tokens: inputCost,
      output_per_1k_tokens: outputCost,
      currency: apiModel.pricing?.currency || 'USD',
    },
    is_available: status === 'available' || status === 'beta' || status === 'preview',
    is_default: false,
  };
}

function groupByProvider(models: Model[]): Map<ModelProvider, Model[]> {
  const grouped = new Map<ModelProvider, Model[]>();

  models.forEach((model) => {
    const existing = grouped.get(model.provider) || [];
    existing.push(model);
    grouped.set(model.provider, existing);
  });

  return grouped;
}

// =============================================================================
// STORE
// =============================================================================

export const useModelsStore = create<ModelsStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // =====================================================================
        // FETCH ACTIONS
        // =====================================================================

        fetchModels: async () => {
          set({ isLoading: true, error: null });

          try {
            const response = await modelsApi.list();

            // Backend may return { models: [...] } or just an array
            const rawModels = Array.isArray(response) 
              ? response 
              : (response.models || []);

            const models = new Map<string, Model>();
            const modelsList: Model[] = [];
            let defaultId: string | null = null;

            rawModels.forEach((apiModel: Record<string, unknown>) => {
              const model = mapApiModel(apiModel);
              if (!model.model_id) return; // Skip malformed entries
              models.set(model.model_id, model);
              modelsList.push(model);

              if (model.is_default) {
                defaultId = model.model_id;
              }
            });

            const { defaultModelId, selectedModelId } = get();

            set({
              models,
              modelsByProvider: groupByProvider(modelsList),
              defaultModelId: defaultId || defaultModelId,
              selectedModelId: selectedModelId || defaultId,
              isLoading: false,
            });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        fetchModelUsage: async () => {
          set({ isLoading: true, error: null });

          try {
            const response = await modelsApi.getUsage();

            const usage: ModelUsage[] = response.usage.map((u) => ({
              model_id: u.model_id,
              period: u.period,
              input_tokens: u.input_tokens,
              output_tokens: u.output_tokens,
              total_cost: u.cost,
              request_count: u.requests,
            }));

            set({ modelUsage: usage, isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        // =====================================================================
        // SELECTION ACTIONS
        // =====================================================================

        selectModel: (modelId: string | null) => {
          set({ selectedModelId: modelId });
        },

        setDefaultModel: (modelId: string) => {
          const { models } = get();
          if (!models.has(modelId)) return;

          set({ defaultModelId: modelId });
        },

        // =====================================================================
        // CONFIG ACTIONS
        // =====================================================================

        getModelConfig: (modelId: string) => {
          const { modelConfigs, models } = get();

          // Return existing config
          const existing = modelConfigs.get(modelId);
          if (existing) return existing;

          // Create default config
          const model = models.get(modelId);
          if (!model) {
            return {
              model_id: modelId,
              temperature: 0.7,
              max_tokens: 4096,
              top_p: 1,
              frequency_penalty: 0,
              presence_penalty: 0,
            };
          }

          const defaultConfig = getDefaultConfig(model);

          // Store for future use
          const newConfigs = new Map(modelConfigs);
          newConfigs.set(modelId, defaultConfig);
          set({ modelConfigs: newConfigs });

          return defaultConfig;
        },

        updateModelConfig: (modelId: string, config: Partial<ModelConfig>) => {
          const { modelConfigs } = get();
          const existing = get().getModelConfig(modelId);

          const updated: ModelConfig = {
            ...existing,
            ...config,
          };

          const newConfigs = new Map(modelConfigs);
          newConfigs.set(modelId, updated);

          set({ modelConfigs: newConfigs });
        },

        resetModelConfig: (modelId: string) => {
          const { models, modelConfigs } = get();
          const model = models.get(modelId);

          if (model) {
            const defaultConfig = getDefaultConfig(model);
            const newConfigs = new Map(modelConfigs);
            newConfigs.set(modelId, defaultConfig);
            set({ modelConfigs: newConfigs });
          }
        },

        // =====================================================================
        // STATE ACTIONS
        // =====================================================================

        setError: (error) => set({ error }),

        reset: () => set(initialState),
      }),
      {
        name: 'cyrenza-models',
        partialize: (state) => ({
          defaultModelId: state.defaultModelId,
          selectedModelId: state.selectedModelId,
          modelConfigs: Array.from(state.modelConfigs.entries()),
        }),
        merge: (persisted, current) => {
          const persistedData = persisted as {
            defaultModelId?: string;
            selectedModelId?: string;
            modelConfigs?: [string, ModelConfig][];
          };

          return {
            ...current,
            defaultModelId: persistedData.defaultModelId || current.defaultModelId,
            selectedModelId: persistedData.selectedModelId || current.selectedModelId,
            modelConfigs: new Map(persistedData.modelConfigs || []),
          };
        },
      }
    ),
    { name: 'ModelsStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectModelsList = (state: ModelsStore) =>
  Array.from(state.models.values());

export const selectAvailableModels = (state: ModelsStore) =>
  Array.from(state.models.values()).filter((m) => m.is_available);

export const selectSelectedModel = (state: ModelsStore) => {
  if (!state.selectedModelId) return null;
  return state.models.get(state.selectedModelId) || null;
};

export const selectDefaultModel = (state: ModelsStore) => {
  if (!state.defaultModelId) return null;
  return state.models.get(state.defaultModelId) || null;
};

export const selectModelsByProvider = (provider: ModelProvider) => (state: ModelsStore) =>
  state.modelsByProvider.get(provider) || [];

export const selectChatModels = (state: ModelsStore) =>
  Array.from(state.models.values()).filter(
    (m) => m.is_available && m.capabilities.includes('chat')
  );

export const selectEmbeddingModels = (state: ModelsStore) =>
  Array.from(state.models.values()).filter(
    (m) => m.is_available && m.capabilities.includes('embedding')
  );

export const selectModelUsageByModel = (modelId: string) => (state: ModelsStore) =>
  state.modelUsage.filter((u) => u.model_id === modelId);

export const selectTotalModelCost = (state: ModelsStore) =>
  state.modelUsage.reduce((sum, u) => sum + u.total_cost, 0);

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('auth:logout', () => {
  useModelsStore.getState().reset();
});
