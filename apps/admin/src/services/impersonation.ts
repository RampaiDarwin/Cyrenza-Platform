// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Impersonation Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  ImpersonateRequest,
  ImpersonateResponse,
  ImpersonationListResponse,
} from '@/types/api';

export const impersonationService = {
  /** Start an impersonation session */
  async impersonate(payload: ImpersonateRequest) {
    const { data } = await apiClient.post<ImpersonateResponse>(
      ENDPOINTS.impersonate,
      payload,
    );
    return data;
  },

  /** List impersonation sessions */
  async listSessions(params?: { active_only?: boolean }) {
    const { data } = await apiClient.get<ImpersonationListResponse>(
      ENDPOINTS.impersonateSessions,
      { params },
    );
    return data;
  },

  /** Revoke an impersonation session */
  async revokeSession(sessionId: string) {
    await apiClient.delete(ENDPOINTS.impersonateSession(sessionId));
  },
};
