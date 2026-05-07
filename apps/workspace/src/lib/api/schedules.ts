/**
 * Cyrenza Schedules API (v4)
 *
 * Cron-style scheduled agent runs.
 *
 *   POST   /v1/schedules       → Create scheduled run
 *   GET    /v1/schedules       → List schedules for workspace
 *   DELETE /v1/schedules/{id}  → Delete schedule
 */

import { get, post, del } from './client';
import { getWorkspaceId } from './interceptors';

// =============================================================================
// TYPES
// =============================================================================

export interface Schedule {
  schedule_id: string;
  workspace_id: string;
  agent_id: string;
  message: string;
  cron_expression: string;
  status?: 'active' | 'paused' | 'deleted';
  last_run_at?: string;
  next_run_at?: string;
  created_at: string;
}

export interface ScheduleCreateRequest {
  workspace_id: string;
  agent_id: string;
  message: string;
  cron_expression: string;
}

// =============================================================================
// API
// =============================================================================

export const schedulesApi = {
  /**
   * Create a scheduled agent run.
   * POST /schedules
   */
  async create(request: ScheduleCreateRequest): Promise<Schedule> {
    return post<Schedule>('/schedules', request);
  },

  /**
   * List schedules for current workspace.
   * GET /schedules?workspace_id=...
   */
  async list(): Promise<Schedule[]> {
    const wsId = getWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;

    const raw = await get<unknown>('/schedules', params);
    if (Array.isArray(raw)) return raw as Schedule[];
    const obj = raw as Record<string, unknown>;
    return (obj.schedules ?? obj.items ?? []) as Schedule[];
  },

  /**
   * Delete a schedule.
   * DELETE /schedules/{id}
   */
  async delete(scheduleId: string): Promise<void> {
    return del(`/schedules/${scheduleId}`);
  },
};
