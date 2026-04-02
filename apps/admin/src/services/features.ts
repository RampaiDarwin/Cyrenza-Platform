// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Feature Flags Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  FeatureFlag,
  FeatureFlagListResponse,
  FeatureFlagCreateRequest,
  FeatureFlagUpdateRequest,
} from '@/types/api';

export const featuresService = {
  /** List all feature flags */
  async list() {
    const { data } = await apiClient.get<FeatureFlagListResponse>(
      ENDPOINTS.features,
    );
    return data;
  },

  /** Create a feature flag */
  async create(payload: FeatureFlagCreateRequest) {
    const { data } = await apiClient.post<FeatureFlag>(
      ENDPOINTS.features,
      payload,
    );
    return data;
  },

  /** Update a feature flag */
  async update(name: string, payload: FeatureFlagUpdateRequest) {
    const { data } = await apiClient.patch<FeatureFlag>(
      ENDPOINTS.featureDetail(name),
      payload,
    );
    return data;
  },

  /** Delete a feature flag */
  async delete(name: string) {
    await apiClient.delete(ENDPOINTS.featureDetail(name));
  },
};
