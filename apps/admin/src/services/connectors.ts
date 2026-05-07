// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Runtime Connectors Service (Cap 4, 2026-04-20)
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  Connector,
  ConnectorCreateRequest,
  ConnectorListResponse,
} from '@/types/connectors';

export const connectorsService = {
  async list() {
    const { data } = await apiClient.get<ConnectorListResponse>(
      ENDPOINTS.connectors,
    );
    return data;
  },

  async add(payload: ConnectorCreateRequest) {
    const { data } = await apiClient.post<Connector>(
      ENDPOINTS.connectors,
      payload,
    );
    return data;
  },

  async remove(connectorId: string) {
    await apiClient.delete(ENDPOINTS.connectorDetail(connectorId));
  },
};
