// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Benchmarks Service (Cap 2)
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type {
  BenchmarkRunDetail,
  BenchmarkRunListResponse,
  BenchmarkVertical,
} from '@/types/learning';

interface RunListParams {
  vertical?: BenchmarkVertical;
  limit?: number;
}

export const benchmarksService = {
  async listRuns(params: RunListParams = {}) {
    const { vertical, limit } = params;
    const query: Record<string, string | number> = {};
    if (vertical && vertical !== 'all') query.vertical = vertical;
    if (limit) query.limit = limit;
    const { data } = await apiClient.get<BenchmarkRunListResponse>(
      ENDPOINTS.benchmarkRuns,
      { params: Object.keys(query).length ? query : undefined },
    );
    return data;
  },

  async getRun(runId: string, losingOnly = false) {
    const { data } = await apiClient.get<BenchmarkRunDetail>(
      ENDPOINTS.benchmarkRun(runId),
      { params: losingOnly ? { losing_only: true } : undefined },
    );
    return data;
  },
};
