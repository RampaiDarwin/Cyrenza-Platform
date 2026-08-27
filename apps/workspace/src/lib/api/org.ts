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

/** Valid industry verticals */
export type Industry =
  | 'business'
  | 'commercial_real_estate'
  | 'consulting'
  | 'finance'
  | 'insurance'
  | 'legal'
  | 'marketing'
  | 'residential_real_estate';

/** Organization roles */
export type OrgRole = 'owner' | 'admin' | 'member';

// --- Invitations ---

export type InvitationCreateRequest = ApiSchema<'FirmInvitationCreate'>;
export type InvitationCreateResponse = ApiSchema<'FirmInvitationCreateResponse'>;
export type BulkInviteRequest = ApiSchema<'FirmBulkInvitationCreate'>;
export type BulkInviteResponse = ApiSchema<'FirmBulkInvitationResponse'>;
export type Invitation = ApiSchema<'FirmInvitationResponse'>;

// --- Users ---

export type OrgUser = ApiSchema<'FirmUserResponse'>;

// --- Billing ---

export interface OrgBilling {
  plan: string;
  enabled_industries: Industry[];
  billing_period: { start: string; end: string };
  tokens: {
    used: number;
    limit: number;
    remaining: number;
    percent_used: number;
  };
  cost_usd: number;
  by_agent: Array<{ agent_id: string; name: string; tokens: number; runs: number }>;
  by_user: Array<{ user_id: string; email: string; tokens: number; runs: number }>;
  warning?: string;
}

// --- Settings ---

export interface OrgBranding {
  company_name?: string;
  primary_color?: string;
  secondary_color?: string;
  header_text?: string;
  footer_text?: string;
  logo_file_id?: string;
  logo_url?: string;
}

export interface OrgSettings {
  name: string;
  slug: string;
  plan: string;
  enabled_industries: Industry[];
  settings: {
    disabled_agents: string[];
    default_model_tier: string;
    branding: OrgBranding;
  };
}

export interface OrgSettingsUpdate {
  name?: string;
  disabled_agents?: string[];
  default_model_tier?: string;
  branding?: Partial<OrgBranding>;
}

export interface FirmProfile {
  name: string;
  slug: string;
  logo_url?: string;
  logo_file_id?: string;
}

// --- Activity ---

export interface ActivityLogEntry {
  id: string;
  actor_id: string;
  actor_email: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details?: Record<string, unknown>;
  created_at: string;
  /**
   * v4 April 2026 — GDPR purge audit rows (and other legally-binding records)
   * are emitted with `immutable: true`. UI should display a lock icon.
   */
  immutable?: boolean;
}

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
