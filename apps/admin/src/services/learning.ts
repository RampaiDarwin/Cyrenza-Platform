// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Learning Effectiveness Service (Cap 2)
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { LearningEffectivenessResponse } from '@/types/learning';

export const learningService = {
  /** Aggregate or per-agent 8-week effectiveness window */
  async getEffectiveness(agentId?: string) {
    const { data } = await apiClient.get<LearningEffectivenessResponse>(
      ENDPOINTS.learningEffectiveness,
      { params: agentId ? { agent_id: agentId } : undefined },
    );
    return data;
  },
};
