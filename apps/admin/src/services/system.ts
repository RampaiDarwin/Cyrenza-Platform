// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – System Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  SystemHealthResponse,
  MaintenanceRequest,
  MaintenanceResponse,
} from '@/types/api';

export const systemService = {
  /** Get system health status */
  async getHealth() {
    const { data } = await apiClient.get<SystemHealthResponse>(
      ENDPOINTS.systemHealth,
    );
    return data;
  },

  /** Get maintenance mode status */
  async getMaintenance() {
    const { data } = await apiClient.get<MaintenanceResponse>(
      ENDPOINTS.maintenance,
    );
    return data;
  },

  /** Enable maintenance mode */
  async enableMaintenance(payload: MaintenanceRequest) {
    const { data } = await apiClient.post<MaintenanceResponse>(
      ENDPOINTS.maintenance,
      payload,
    );
    return data;
  },

  /** Disable maintenance mode */
  async disableMaintenance() {
    const { data } = await apiClient.delete<MaintenanceResponse>(
      ENDPOINTS.maintenance,
    );
    return data;
  },
};
