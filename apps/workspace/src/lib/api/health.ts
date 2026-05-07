/**
 * Cyrenza Health API (v4)
 *
 *   GET /health  → { status, version, agents_loaded, environment, checks }
 *
 * NOTE: No /v1/ prefix — this endpoint is at the root.
 */

import { getApiUrl } from '@/lib/env';

// =============================================================================
// TYPES
// =============================================================================

export interface ServiceCheck {
  status: 'up' | 'down';
  latency_ms?: number;
}

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  agents_loaded: number;
  environment?: string;
  checks: {
    postgres: ServiceCheck;
    redis: ServiceCheck;
    weaviate?: ServiceCheck;
    llm_configured: boolean;
  };
}

// =============================================================================
// API
// =============================================================================

export const healthApi = {
  /**
   * Check backend health.
   * GET /health (no /v1/ prefix)
   */
  async check(): Promise<HealthResponse> {
    const apiUrl = getApiUrl();
    const res = await fetch(`${apiUrl}/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Health check failed: ${res.status}`);
    }
    return res.json();
  },
};
