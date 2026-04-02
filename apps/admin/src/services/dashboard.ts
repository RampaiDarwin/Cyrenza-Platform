// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Dashboard Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { PlatformDashboardResponse } from '@/types/api';

export const dashboardService = {
  /** Get platform dashboard stats */
  async getStats() {
    const { data } = await apiClient.get<PlatformDashboardResponse>(
      ENDPOINTS.dashboard,
    );
    return data;
  },
};
