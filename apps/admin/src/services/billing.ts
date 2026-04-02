// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Billing / Revenue Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { RevenueOverviewResponse } from '@/types/api';

export const billingService = {
  /** Get revenue overview */
  async getOverview() {
    const { data } = await apiClient.get<RevenueOverviewResponse>(
      ENDPOINTS.billingOverview,
    );
    return data;
  },
};
