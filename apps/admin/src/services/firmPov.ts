// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Firm POV Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  FirmPOV,
  FirmPOVListResponse,
  FirmPOVCreateRequest,
  FirmPOVUpdateRequest,
  FirmPOVRejectRequest,
  FirmPOVSupersedeRequest,
  POVStatus,
} from '@/types/pov';

export const firmPovService = {
  /** List POVs, optionally filtered by status */
  async list(status?: POVStatus) {
    const { data } = await apiClient.get<FirmPOVListResponse>(
      ENDPOINTS.firmPov,
      { params: status ? { status } : undefined },
    );
    return data;
  },

  /** Get a single POV */
  async get(povId: string) {
    const { data } = await apiClient.get<FirmPOV>(
      ENDPOINTS.firmPovDetail(povId),
    );
    return data;
  },

  /** Create a new draft POV */
  async create(payload: FirmPOVCreateRequest) {
    const { data } = await apiClient.post<FirmPOV>(
      ENDPOINTS.firmPov,
      payload,
    );
    return data;
  },

  /** Update a POV (typically draft) */
  async update(povId: string, payload: FirmPOVUpdateRequest) {
    const { data } = await apiClient.patch<FirmPOV>(
      ENDPOINTS.firmPovDetail(povId),
      payload,
    );
    return data;
  },

  /** Approve a draft POV → promotes to live */
  async approve(povId: string) {
    const { data } = await apiClient.post<FirmPOV>(
      ENDPOINTS.firmPovApprove(povId),
    );
    return data;
  },

  /** Reject a draft POV with reason */
  async reject(povId: string, payload: FirmPOVRejectRequest) {
    const { data } = await apiClient.post<FirmPOV>(
      ENDPOINTS.firmPovReject(povId),
      payload,
    );
    return data;
  },

  /** Supersede a live POV with a new version */
  async supersede(povId: string, payload: FirmPOVSupersedeRequest) {
    const { data } = await apiClient.post<FirmPOV>(
      ENDPOINTS.firmPovSupersede(povId),
      payload,
    );
    return data;
  },

  /** Delete a draft POV */
  async delete(povId: string) {
    await apiClient.delete(ENDPOINTS.firmPovDetail(povId));
  },
};
