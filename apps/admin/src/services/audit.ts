// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Audit Logs Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { AuditLogsResponse, AuditLogParams } from '@/types/api';

export const auditService = {
  /** Get audit logs with filtering and pagination */
  async getLogs(params?: AuditLogParams) {
    const { data } = await apiClient.get<AuditLogsResponse>(
      ENDPOINTS.auditLogs,
      { params },
    );
    return data;
  },
};
