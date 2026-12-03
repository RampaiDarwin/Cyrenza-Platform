/**
 * Cyrenza Organization Admin API (v4)
 *
 * Organization endpoints under /v1/org/* for firm administration:
 *   - Invitations (single, bulk, list, cancel)
 *   - User management (list, role change, deactivate)
 *   - Billing dashboard
 *   - Org settings + branding
 *   - Activity log
 *
 * Access: admin+ unless noted otherwise.
 */

import { get, post, patch, del } from './client';
import type { ApiSchema } from './contract';

// =============================================================================
// TYPES
// =============================================================================

export type OrgRole = 'owner' | 'admin' | 'member';
export type InvitationCreateRequest = ApiSchema<'FirmInvitationCreate'>;
export type InvitationCreateResponse = ApiSchema<'FirmInvitationCreateResponse'>;
export type BulkInviteRequest = ApiSchema<'FirmBulkInvitationCreate'>;
export type BulkInviteResponse = ApiSchema<'FirmBulkInvitationResponse'>;
export type Invitation = ApiSchema<'FirmInvitationResponse'>;
export type OrgUser = ApiSchema<'FirmUserResponse'>;
export type OrgBilling = ApiSchema<'FirmBillingResponse'>;
export type OrgBranding = ApiSchema<'FirmBranding'>;
export type OrgSettings = ApiSchema<'FirmSettingsResponse'>;
export type OrgSettingsUpdate = ApiSchema<'FirmSettingsUpdate'>;
export type FirmProfile = ApiSchema<'FirmProfileResponse'>;
export type ActivityLogEntry = ApiSchema<'FirmActivityResponse'>;

// =============================================================================
// API
// =============================================================================

export const orgApi = {
  async getProfile(): Promise<FirmProfile> {
    const profile = await get<FirmProfile>('/org/profile');
    return {
      ...profile,
      logo_url:
        profile.logo_url ||
        (profile.logo_file_id
          ? `/api/backend/v1/vault/files/${profile.logo_file_id}/download`
          : undefined),
    };
  },

  // =========================================================================
  // INVITATIONS
  // =========================================================================

  /**
   * Send a single invitation.
   * POST /org/invitations
   */
  async createInvitation(request: InvitationCreateRequest): Promise<InvitationCreateResponse> {
    return post<InvitationCreateResponse>('/org/invitations', request);
  },

  /**
   * Send bulk invitations (up to 500).
   * POST /org/invitations/bulk
   */
  async bulkInvite(request: BulkInviteRequest): Promise<BulkInviteResponse> {
    return post<BulkInviteResponse>('/org/invitations/bulk', request);
  },

  /**
   * List invitations with optional status filter.
   * GET /org/invitations?status=pending
   */
  async listInvitations(status?: string): Promise<Invitation[]> {
    return get<Invitation[]>('/org/invitations', status ? { status } : undefined);
  },

  /**
   * Cancel a pending invitation.
   * DELETE /org/invitations/{id}
   */
  async cancelInvitation(invitationId: string): Promise<void> {
    return del(`/org/invitations/${invitationId}`);
  },

  // =========================================================================
  // USER MANAGEMENT
  // =========================================================================

  /**
   * List all org users.
   * GET /org/users
   */
  async listUsers(): Promise<OrgUser[]> {
    return get<OrgUser[]>('/org/users');
  },

  /**
   * Change a user's role (owner only).
   * PATCH /org/users/{id}/role
   */
  async updateUserRole(userId: string, role: 'admin' | 'member'): Promise<ApiSchema<'FirmUserRoleResponse'>> {
    return patch<ApiSchema<'FirmUserRoleResponse'>>(`/org/users/${userId}/role`, { role });
  },

  async updateUserStatus(
    userId: string,
    status: 'active' | 'suspended',
  ): Promise<ApiSchema<'FirmUserStatusResponse'>> {
    return patch<ApiSchema<'FirmUserStatusResponse'>>(
      `/org/users/${userId}/status`,
      { status },
    );
  },

  async transferOwnership(
    targetUserId: string,
  ): Promise<ApiSchema<'FirmOwnershipTransferResponse'>> {
    return post<ApiSchema<'FirmOwnershipTransferResponse'>>(
      '/org/ownership-transfer',
      { target_user_id: targetUserId },
    );
  },

  /**
   * Soft-deactivate a user (admin+, cannot remove owner).
   * DELETE /org/users/{id}
   */
  async removeUser(userId: string): Promise<void> {
    return del(`/org/users/${userId}`);
  },

  // =========================================================================
  // BILLING DASHBOARD
  // =========================================================================

  /**
   * Get org billing dashboard with usage breakdown.
   * GET /org/billing
   */
  async getBilling(): Promise<OrgBilling> {
    return get<OrgBilling>('/org/billing');
  },

  // =========================================================================
  // SETTINGS
  // =========================================================================

  /**
   * Get org settings including branding and enabled industries.
   * GET /org/settings
   */
  async getSettings(): Promise<OrgSettings> {
    return get<OrgSettings>('/org/settings');
  },

  /**
   * Update org settings (branding, disabled agents, default model tier).
   * PATCH /org/settings
   */
  async updateSettings(updates: OrgSettingsUpdate): Promise<{ status: string }> {
    return patch<{ status: string }>('/org/settings', updates);
  },

  // =========================================================================
  // ACTIVITY LOG
  // =========================================================================

  /**
   * Get paginated activity log.
   * GET /org/activity?action=...&resource_type=...&page=1&page_size=50
   */
  async getActivityLog(options?: {
    action?: string;
    resource_type?: string;
    page?: number;
    page_size?: number;
  }): Promise<ActivityLogEntry[]> {
    const raw = await get<unknown>('/org/activity', options);
    return Array.isArray(raw) ? raw : (raw as Record<string, unknown>).entries as ActivityLogEntry[] ?? [];
  },
};
