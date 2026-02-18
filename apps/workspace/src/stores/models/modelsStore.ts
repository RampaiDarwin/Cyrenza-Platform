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

function mapApiModel(apiModel: {
  id: string;
  name: string;
  provider: 'openai' | 'anthropic' | 'google' | 'azure' | 'custom';
  type: 'chat' | 'embedding' | 'image' | 'audio';
  capabilities: string[];
  context_window: number;
  pricing: { input_per_1k: number; output_per_1k: number };
  status: 'available' | 'deprecated' | 'beta';
  description?: string;
}): Model {
  return {
    model_id: apiModel.id,
    provider: apiModel.provider as ModelProvider,
    name: apiModel.name,
    display_name: apiModel.name,
    description: apiModel.description,
    capabilities: apiModel.capabilities as ModelCapability[],
    context_window: apiModel.context_window,
    max_output_tokens: apiModel.context_window / 4, // Estimate
    pricing: {
      input_per_1k_tokens: apiModel.pricing.input_per_1k,
      output_per_1k_tokens: apiModel.pricing.output_per_1k,
      currency: 'USD',
    },
    is_available: apiModel.status === 'available' || apiModel.status === 'beta',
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

            const models = new Map<string, Model>();
            const modelsList: Model[] = [];
            let defaultId: string | null = null;

            response.models.forEach((apiModel) => {
              const model = mapApiModel(apiModel);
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
