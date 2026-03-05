// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Dashboard Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { DashboardStats } from '@/types/api';

export const dashboardService = {
  /** Get dashboard statistics */
  async getStats() {
    const { data } = await apiClient.get<DashboardStats>(ENDPOINTS.dashboard);
    return data;
  },
};
