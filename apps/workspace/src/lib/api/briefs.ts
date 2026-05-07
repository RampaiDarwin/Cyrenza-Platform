/**
 * Cyrenza Briefs API
 *
 * Proactive briefs inbox — last 14 materially-scored updates.
 * Backend endpoints shipped 2026-04-20.
 */

import { get, post, patch } from './client';
import type { Brief, BriefPreferences, BriefChannel } from '@/stores/briefs/types';

export const briefsApi = {
  /**
   * List the user's latest briefs.
   * GET /v1/users/me/briefs?limit=14
   */
  async list(limit = 14): Promise<Brief[]> {
    const raw = await get<unknown>('/users/me/briefs', { limit });
    if (Array.isArray(raw)) return raw as Brief[];
    const obj = raw as Record<string, unknown>;
    return ((obj.briefs ?? obj.items ?? []) as Brief[]);
  },

  /**
   * Get one brief with items + delivery status.
   * GET /v1/users/me/briefs/{id}
   */
  async get(briefId: string): Promise<Brief> {
    return get<Brief>(`/users/me/briefs/${briefId}`);
  },

  /**
   * Mark a brief as opened. Resets the suppression counter server-side.
   * POST /v1/users/me/briefs/{id}/opened?via=inapp
   */
  async markOpened(briefId: string, via: BriefChannel = 'inapp'): Promise<void> {
    await post<void>(`/users/me/briefs/${briefId}/opened`, null, { params: { via } });
  },

  /**
   * Get brief preferences.
   * GET /v1/users/me/brief-preferences
   */
  async getPreferences(): Promise<BriefPreferences> {
    return get<BriefPreferences>('/users/me/brief-preferences');
  },

  /**
   * Update brief preferences.
   * PATCH /v1/users/me/brief-preferences
   */
  async updatePreferences(prefs: Partial<BriefPreferences>): Promise<BriefPreferences> {
    return patch<BriefPreferences>('/users/me/brief-preferences', prefs);
  },

  /**
   * Hard opt-out of all brief delivery.
   * POST /v1/users/me/brief-unsubscribe
   */
  async unsubscribe(): Promise<void> {
    await post<void>('/users/me/brief-unsubscribe');
  },
};

export default briefsApi;
