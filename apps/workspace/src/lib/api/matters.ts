/**
 * Cyrenza Matters API — Phase H (2026-05).
 *
 * Wires the new `/v1/matters/*` router, the per-message staleness +
 * re-evaluate endpoints under `/v1/conversations/*`, and the proactive
 * messages inbox.
 */

import { get, post, patch, del } from './client';
import type {
  AddOwnerRequest,
  CreateShareRequest,
  CreateShareResponse,
  CrossMatterFindingsResponse,
  Matter,
  MatterDetail,
  MatterKPIs,
  MatterListParams,
  MatterOwner,
  MatterReassignRequest,
  MatterReassignResponse,
  MatterRecentConversation,
  MatterSettingsPatch,
  MatterShare,
  MatterWorkplan,
  ProactiveMessage,
  ProactiveMessageListParams,
  ReEvaluateResponse,
  StalenessReport,
} from '@/stores/matters/types';

export const mattersApi = {
  // ---------------------------------------------------------------------------
  // List + detail
  // ---------------------------------------------------------------------------

  /**
   * GET /v1/matters — list matters for the tenant.
   * Filters: status, assigned_agent_id, entity_type. Sorted by last user touch.
   */
  async list(params: MatterListParams = {}): Promise<Matter[]> {
    const raw = await get<unknown>('/matters', params as Record<string, unknown>);
    if (Array.isArray(raw)) return raw as Matter[];
    const obj = raw as Record<string, unknown>;
    return ((obj.matters ?? obj.items ?? []) as Matter[]);
  },

  /**
   * GET /v1/matters/{id} — full matter view.
   */
  async get(matterId: string): Promise<MatterDetail> {
    return get<MatterDetail>(`/matters/${matterId}`);
  },

  /**
   * GET /v1/matters/{id}/workplan — light poll, no joins.
   */
  async getWorkplan(matterId: string): Promise<MatterWorkplan> {
    return get<MatterWorkplan>(`/matters/${matterId}/workplan`);
  },

  /**
   * GET /v1/matters/{id}/conversations — conversations linked to this matter.
   */
  async getConversations(matterId: string): Promise<MatterRecentConversation[]> {
    const raw = await get<unknown>(`/matters/${matterId}/conversations`);
    if (Array.isArray(raw)) return raw as MatterRecentConversation[];
    const obj = raw as Record<string, unknown>;
    return ((obj.conversations ?? obj.items ?? []) as MatterRecentConversation[]);
  },

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------

  /**
   * PATCH /v1/matters/{id} — reassign primary agent OR mutate settings.
   * Two callers: `reassign(id, {assigned_agent_id, reason})` for ownership,
   * and `patchSettings(id, settingsPatch)` for the toggle/cap drawer.
   */
  async reassign(
    matterId: string,
    request: MatterReassignRequest,
  ): Promise<MatterReassignResponse> {
    return patch<MatterReassignResponse>(`/matters/${matterId}`, request);
  },

  async patchSettings(
    matterId: string,
    settings: MatterSettingsPatch,
  ): Promise<Matter> {
    return patch<Matter>(`/matters/${matterId}`, settings);
  },

  // ---------------------------------------------------------------------------
  // Proactive messages inbox
  // ---------------------------------------------------------------------------

  /**
   * GET /v1/users/me/proactive-messages — inbox of `decision='surfaced_now'` rows.
   */
  async listProactiveMessages(
    params: ProactiveMessageListParams = {},
  ): Promise<ProactiveMessage[]> {
    const raw = await get<unknown>(
      '/users/me/proactive-messages',
      params as Record<string, unknown>,
    );
    if (Array.isArray(raw)) return raw as ProactiveMessage[];
    const obj = raw as Record<string, unknown>;
    return ((obj.messages ?? obj.items ?? []) as ProactiveMessage[]);
  },

  /**
   * POST /v1/users/me/proactive-messages/{id}/ack — dismiss/mark-read. Idempotent.
   */
  async ackProactiveMessage(messageId: string): Promise<void> {
    await post<void>(`/users/me/proactive-messages/${messageId}/ack`);
  },

  // ---------------------------------------------------------------------------
  // Per-message staleness + re-evaluate (Phase H.6)
  // ---------------------------------------------------------------------------

  /**
   * GET /v1/conversations/{id}/messages/{msg_id}/staleness
   * Pure-read; safe to call on every conversation render or every 60s.
   */
  async getStaleness(
    conversationId: string,
    messageId: string,
  ): Promise<StalenessReport> {
    return get<StalenessReport>(
      `/conversations/${conversationId}/messages/${messageId}/staleness`,
    );
  },

  /**
   * POST /v1/conversations/{id}/messages/{msg_id}/re-evaluate
   * Queues a job; the follow-on lands as a fresh assistant message under
   * the original via the existing chat persistence path.
   */
  async reEvaluate(
    conversationId: string,
    messageId: string,
  ): Promise<ReEvaluateResponse> {
    return post<ReEvaluateResponse>(
      `/conversations/${conversationId}/messages/${messageId}/re-evaluate`,
    );
  },

  // ---------------------------------------------------------------------------
  // Phase I A — engagement KPIs
  // ---------------------------------------------------------------------------

  /** GET /v1/matters/{id}/kpis?window_days=30 — pure read, no LLM. */
  async getKPIs(matterId: string, windowDays = 30): Promise<MatterKPIs> {
    return get<MatterKPIs>(`/matters/${matterId}/kpis`, { window_days: windowDays });
  },

  // ---------------------------------------------------------------------------
  // Phase I D — multi-agent owners
  // ---------------------------------------------------------------------------

  async listOwners(matterId: string): Promise<MatterOwner[]> {
    const raw = await get<unknown>(`/matters/${matterId}/owners`);
    if (Array.isArray(raw)) return raw as MatterOwner[];
    const obj = raw as Record<string, unknown>;
    return ((obj.owners ?? obj.items ?? []) as MatterOwner[]);
  },

  async addOwner(matterId: string, request: AddOwnerRequest): Promise<MatterOwner> {
    return post<MatterOwner>(`/matters/${matterId}/owners`, request);
  },

  async removeOwner(matterId: string, agentId: string): Promise<void> {
    await del<void>(`/matters/${matterId}/owners/${agentId}`);
  },

  // ---------------------------------------------------------------------------
  // Phase I B — external sharing (token-gated viewers)
  // ---------------------------------------------------------------------------

  async listShares(matterId: string): Promise<MatterShare[]> {
    const raw = await get<unknown>(`/matters/${matterId}/shares`);
    if (Array.isArray(raw)) return raw as MatterShare[];
    const obj = raw as Record<string, unknown>;
    return ((obj.shares ?? obj.items ?? []) as MatterShare[]);
  },

  /**
   * POST /v1/matters/{id}/shares — creates a token. The raw token is
   * returned ONCE; subsequent reads only see the hash. The caller must
   * surface the token + public URL to the user immediately and not
   * persist it.
   */
  async createShare(
    matterId: string,
    request: CreateShareRequest,
  ): Promise<CreateShareResponse> {
    return post<CreateShareResponse>(`/matters/${matterId}/shares`, request);
  },

  async revokeShare(matterId: string, shareId: string): Promise<void> {
    await del<void>(`/matters/${matterId}/shares/${shareId}`);
  },

  // ---------------------------------------------------------------------------
  // Phase I E — cross-matter findings (workspace + user-scoped)
  // ---------------------------------------------------------------------------

  async getWorkspaceFindings(
    workspaceId: string,
    params: { window_days?: number; min_recurrence?: number } = {},
  ): Promise<CrossMatterFindingsResponse> {
    return get<CrossMatterFindingsResponse>(
      `/workspaces/${workspaceId}/cross-matter-findings`,
      params as Record<string, unknown>,
    );
  },

  async getUserFindings(
    params: { window_days?: number; min_recurrence?: number } = {},
  ): Promise<CrossMatterFindingsResponse> {
    return get<CrossMatterFindingsResponse>(
      '/users/me/cross-matter-findings',
      params as Record<string, unknown>,
    );
  },
};

export default mattersApi;
