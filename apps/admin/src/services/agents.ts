// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Agents Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { Agent } from '@/types/api';

export const agentsService = {
  /** List all agents */
  async list() {
    const { data } = await apiClient.get<Agent[]>(ENDPOINTS.agents);
    return data;
  },
};
