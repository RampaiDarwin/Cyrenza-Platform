// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Customers Service (formerly Tenants)
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  CustomerListResponse,
  CustomerListParams,
  CustomerDetail,
  CustomerCreateRequest,
  CustomerUpdateRequest,
  CustomerSuspendRequest,
  CustomerCreditRequest,
  CustomerCreditResponse,
} from '@/types/api';

export const customersService = {
  /** List customers with search/filter/pagination */
  async list(params?: CustomerListParams) {
    const { data } = await apiClient.get<CustomerListResponse>(
      ENDPOINTS.customers,
      { params },
    );
    return data;
  },

  /** Get customer god view by org_id */
  async getById(orgId: string) {
    const { data } = await apiClient.get<CustomerDetail>(
      ENDPOINTS.customerDetail(orgId),
    );
    return data;
  },

  /** Create a new customer */
  async create(payload: CustomerCreateRequest) {
    const { data } = await apiClient.post<CustomerDetail>(
      ENDPOINTS.customers,
      payload,
    );
    return data;
  },

  /** Update a customer */
  async update(orgId: string, payload: CustomerUpdateRequest) {
    const { data } = await apiClient.patch<CustomerDetail>(
      ENDPOINTS.customerDetail(orgId),
      payload,
    );
    return data;
  },

  /** Suspend a customer */
  async suspend(orgId: string, payload: CustomerSuspendRequest) {
    const { data } = await apiClient.post<CustomerDetail>(
      ENDPOINTS.customerSuspend(orgId),
      payload,
    );
    return data;
  },

  /** Activate a customer */
  async activate(orgId: string) {
    const { data } = await apiClient.post<CustomerDetail>(
      ENDPOINTS.customerActivate(orgId),
    );
    return data;
  },

  /** Issue bonus credits */
  async issueCredits(orgId: string, payload: CustomerCreditRequest) {
    const { data } = await apiClient.post<CustomerCreditResponse>(
      ENDPOINTS.customerCredits(orgId),
      payload,
    );
    return data;
  },

  /** Soft-delete a customer (SUPER_ADMIN only) */
  async delete(orgId: string) {
    await apiClient.delete(ENDPOINTS.customerDelete(orgId));
  },
};
