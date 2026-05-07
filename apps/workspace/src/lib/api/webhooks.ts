/**
 * Cyrenza Webhooks API (v4)
 *
 * Webhook management for event notifications.
 *
 *   POST   /v1/webhooks       → Create webhook (returns HMAC secret)
 *   GET    /v1/webhooks       → List webhooks
 *   DELETE /v1/webhooks/{id}  → Delete webhook
 */

import { get, post, del } from './client';

// =============================================================================
// TYPES
// =============================================================================

export type WebhookEvent =
  | 'conversation.completed'
  | 'artifact.created'
  | string;

export interface Webhook {
  webhook_id: string;
  url: string;
  events: WebhookEvent[];
  secret?: string;
  status?: 'active' | 'disabled';
  created_at: string;
}

export interface WebhookCreateRequest {
  url: string;
  events: WebhookEvent[];
}

// =============================================================================
// API
// =============================================================================

export const webhooksApi = {
  /**
   * Create a webhook. Returns HMAC signing secret (shown only once).
   * POST /webhooks
   */
  async create(request: WebhookCreateRequest): Promise<Webhook> {
    return post<Webhook>('/webhooks', request);
  },

  /**
   * List webhooks.
   * GET /webhooks
   */
  async list(): Promise<Webhook[]> {
    const raw = await get<unknown>('/webhooks');
    if (Array.isArray(raw)) return raw as Webhook[];
    const obj = raw as Record<string, unknown>;
    return (obj.webhooks ?? obj.items ?? []) as Webhook[];
  },

  /**
   * Delete a webhook.
   * DELETE /webhooks/{id}
   */
  async delete(webhookId: string): Promise<void> {
    return del(`/webhooks/${webhookId}`);
  },
};
