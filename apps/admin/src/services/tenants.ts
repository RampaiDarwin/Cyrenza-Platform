// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Tenants Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  Tenant,
  TenantDetail,
  TenantUsage,
  CreateTenantPayload,
  PaginatedResponse,
} from '@/types/api';

export const tenantsService = {
  /** List all tenants */
  async list(params?: { page?: number; limit?: number; status?: string }) {
    const { data } = await apiClient.get<PaginatedResponse<Tenant>>(
      ENDPOINTS.tenants,
      { params },
    );
    return data;
  },

  /** Get tenant by ID */
  async getById(id: string) {
    const { data } = await apiClient.get<TenantDetail>(
      ENDPOINTS.tenantDetail(id),
    );
    return data;
  },

  /** Create a new tenant */
  async create(payload: CreateTenantPayload) {
    const { data } = await apiClient.post<Tenant>(ENDPOINTS.tenants, payload);
    return data;
  },

  /** Suspend a tenant */
  async suspend(id: string) {
    const { data } = await apiClient.post<Tenant>(ENDPOINTS.tenantSuspend(id));
    return data;
  },

  /** Activate a tenant */
  async activate(id: string) {
    const { data } = await apiClient.post<Tenant>(
      ENDPOINTS.tenantActivate(id),
    );
    return data;
  },

  /** Get tenant usage metrics */
  async getUsage(id: string) {
    const { data } = await apiClient.get<TenantUsage>(
      ENDPOINTS.tenantUsage(id),
    );
    return data;
  },
};
