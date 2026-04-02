// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Compliance Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { ComplianceStatusResponse } from '@/types/api';

export const complianceService = {
  /** Get compliance status */
  async getStatus() {
    const { data } = await apiClient.get<ComplianceStatusResponse>(
      ENDPOINTS.complianceStatus,
    );
    return data;
  },
};
