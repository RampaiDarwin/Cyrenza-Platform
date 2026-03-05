// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – System Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  SystemHealth,
  MaintenanceModePayload,
  MaintenanceModeStatus,
} from '@/types/api';

export const systemService = {
  /** Get system health status */
  async getHealth() {
    const { data } = await apiClient.get<SystemHealth>(ENDPOINTS.systemHealth);
    return data;
  },

  /** Set maintenance mode */
  async setMaintenance(payload: MaintenanceModePayload) {
    const { data } = await apiClient.post<MaintenanceModeStatus>(
      ENDPOINTS.maintenance,
      payload,
    );
    return data;
  },
};
