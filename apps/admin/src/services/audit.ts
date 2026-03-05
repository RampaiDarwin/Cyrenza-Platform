// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Audit Logs Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { AuditLog, AuditLogParams, PaginatedResponse } from '@/types/api';

export const auditService = {
  /** Get audit logs */
  async getLogs(params?: AuditLogParams) {
    const { data } = await apiClient.get<PaginatedResponse<AuditLog>>(
      ENDPOINTS.auditLogs,
      { params },
    );
    return data;
  },
};
