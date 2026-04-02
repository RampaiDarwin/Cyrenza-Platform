// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Agents Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { AgentListResponse } from '@/types/api';

export const agentsService = {
  /** List all agents, optionally filtered by industry */
  async list(params?: { industry?: string }) {
    const { data } = await apiClient.get<AgentListResponse>(ENDPOINTS.agents, {
      params,
    });
    return data;
  },
};
