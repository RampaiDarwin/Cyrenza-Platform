// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Compliance Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { ComplianceStatus } from '@/types/api';

export const complianceService = {
  /** Get compliance status */
  async getStatus() {
    const { data } = await apiClient.get<ComplianceStatus>(
      ENDPOINTS.complianceStatus,
    );
    return data;
  },
};
