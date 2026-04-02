// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Models Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { ModelListResponse } from '@/types/api';

export const modelsService = {
  /** List all available models */
  async list() {
    const { data } = await apiClient.get<ModelListResponse>(ENDPOINTS.models);
    return data;
  },
};
