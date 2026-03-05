// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Billing Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { BillingOverview } from '@/types/api';

export const billingService = {
  /** Get billing overview */
  async getOverview() {
    const { data } = await apiClient.get<BillingOverview>(
      ENDPOINTS.billingOverview,
    );
    return data;
  },
};
