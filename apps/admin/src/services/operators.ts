// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Operators Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  Operator,
  OperatorListResponse,
  OperatorCreateRequest,
  OperatorUpdateRequest,
} from '@/types/api';

export const operatorsService = {
  /** List all operators */
  async list(params?: { active_only?: boolean }) {
    const { data } = await apiClient.get<OperatorListResponse>(
      ENDPOINTS.operators,
      { params },
    );
    return data;
  },

  /** Create an operator */
  async create(payload: OperatorCreateRequest) {
    const { data } = await apiClient.post<Operator>(
      ENDPOINTS.operators,
      payload,
    );
    return data;
  },

  /** Update an operator */
  async update(operatorId: string, payload: OperatorUpdateRequest) {
    const { data } = await apiClient.patch<Operator>(
      ENDPOINTS.operatorDetail(operatorId),
      payload,
    );
    return data;
  },

  /** Deactivate an operator (soft-delete) */
  async delete(operatorId: string) {
    await apiClient.delete(ENDPOINTS.operatorDetail(operatorId));
  },
};
