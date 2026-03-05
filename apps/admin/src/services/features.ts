// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Feature Flags Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  FeatureFlag,
  CreateFeatureFlagPayload,
  ToggleFeatureFlagPayload,
} from '@/types/api';

export const featuresService = {
  /** List all feature flags */
  async list() {
    const { data } = await apiClient.get<FeatureFlag[]>(ENDPOINTS.features);
    return data;
  },

  /** Create a feature flag */
  async create(payload: CreateFeatureFlagPayload) {
    const { data } = await apiClient.post<FeatureFlag>(
      ENDPOINTS.features,
      payload,
    );
    return data;
  },

  /** Toggle a feature flag */
  async toggle(name: string, payload: ToggleFeatureFlagPayload) {
    const { data } = await apiClient.patch<FeatureFlag>(
      ENDPOINTS.featureToggle(name),
      payload,
    );
    return data;
  },
};
