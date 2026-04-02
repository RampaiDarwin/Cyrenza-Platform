/**
 * Models — React Query hooks
 *
 * Server state for AI model listing, config, and usage.
 * Replaces modelsStore fetch methods; client state (selectedModelId,
 * defaultModelId, modelConfigs) stays in Zustand.
 */

import { useQuery } from '@tanstack/react-query';
import { modelsApi } from '@/lib/api';
import type { Model, ModelUsage } from '@/lib/api/models';

export const modelKeys = {
  all: ['models'] as const,
  list: (provider?: string, type?: string) => [...modelKeys.all, 'list', provider, type] as const,
  detail: (id: string) => [...modelKeys.all, 'detail', id] as const,
  config: () => [...modelKeys.all, 'config'] as const,
  usage: (period: string) => [...modelKeys.all, 'usage', period] as const,
};

/**
 * Fetch all available models. Models rarely change — long staleTime.
 */
export function useModels(provider?: string, type?: string) {
  return useQuery({
    queryKey: modelKeys.list(provider, type),
    queryFn: async () => {
      const res = await modelsApi.list(provider, type);
      return (res.models ?? []) as Model[];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes — models are semi-static
  });
}

/**
 * Fetch a single model by ID.
 */
export function useModel(modelId: string) {
  return useQuery({
    queryKey: modelKeys.detail(modelId),
    queryFn: () => modelsApi.get(modelId),
    enabled: !!modelId,
    staleTime: 10 * 60 * 1000,
  });
}

/**
 * Fetch workspace default model config.
 */
export function useModelConfig() {
  return useQuery({
    queryKey: modelKeys.config(),
    queryFn: () => modelsApi.getConfig(),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Fetch model usage statistics.
 */
export function useModelUsage(period: 'day' | 'week' | 'month' = 'month') {
  return useQuery({
    queryKey: modelKeys.usage(period),
    queryFn: async () => {
      const res = await modelsApi.getUsage(period);
      return (res.usage ?? []) as ModelUsage[];
    },
    staleTime: 2 * 60 * 1000, // 2 minutes — usage changes frequently
  });
}
