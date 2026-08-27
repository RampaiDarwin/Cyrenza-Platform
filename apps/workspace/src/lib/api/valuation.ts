import { get, post } from './client';
import type { ApiSchema } from './contract';

export type ValuationRun = ApiSchema<'ValuationRunResponse'>;

export const valuationApi = {
  listRuns: (dealId: string, professionalWorkId?: string) =>
    get<ValuationRun[]>(
      `/deals/${dealId}/valuation/runs`,
      professionalWorkId
        ? { professional_work_id: professionalWorkId }
        : undefined,
    ),

  getRun: (dealId: string, runId: string) =>
    get<ValuationRun>(`/deals/${dealId}/valuation/runs/${runId}`),

  reviewRun: (
    dealId: string,
    runId: string,
    body: ApiSchema<'ValuationReviewRequest'>,
  ) => post<ValuationRun>(
    `/deals/${dealId}/valuation/runs/${runId}/review`,
    body,
  ),
};
