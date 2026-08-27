import { get, patch, post } from './client';
import type { ApiOperation, ApiSchema } from './contract';

export type ProductionContract = ApiSchema<'ProductionContractResponse'>;
export type ProductionDeliverable = ApiSchema<'DeliverableResponse'>;
export type ProductionDeliverableList = ApiSchema<'DeliverableListResponse'>;
export type ProductionVersion = ApiSchema<'VersionResponse'>;
export type ProductionVersionDetail = ApiSchema<'VersionDetailResponse'>;
export type ProductionVersionList = ApiSchema<'VersionListResponse'>;
export type ProductionEvaluation = ApiSchema<'EvaluationResponse'>;
export type ProductionFinding = ApiSchema<'FindingResponse'>;
export type ProductionReviewSession = ApiSchema<'ReviewSessionResponse'>;
export type ProductionCorrection = ApiSchema<'CorrectionResponse'>;
export type ProductionAcceptance = ApiSchema<'AcceptanceResponse'>;
export type ProductionCostRate = ApiSchema<'CostRateResponse'>;
export type ProductionMetrics = ApiSchema<'ProductionMetricsResponse'>;
export type ProductionException = ApiSchema<'ProductionExceptionResponse'>;
export type ProductionDelegationSignal = ApiSchema<'DelegationSignalResponse'>;
export type ProductionDeliverableListParams = NonNullable<
  ApiOperation<'list_production_deliverables_v1_deals__deal_id__production_deliverables_get'>['parameters']['query']
>;

function versionPath(dealId: string, deliverableId: string, versionId: string): string {
  return `/deals/${dealId}/production-deliverables/${deliverableId}/versions/${versionId}`;
}

export const productionApi = {
  getContract: () => get<ProductionContract>('/production/contract'),

  listDeliverables: (dealId: string, params: ProductionDeliverableListParams = {}) =>
    Object.keys(params).length > 0
      ? get<ProductionDeliverableList>(
        `/deals/${dealId}/production-deliverables`,
        params,
      )
      : get<ProductionDeliverableList>(`/deals/${dealId}/production-deliverables`),

  createDeliverable: (dealId: string, body: ApiSchema<'DeliverableCreate'>) =>
    post<ProductionDeliverable>(`/deals/${dealId}/production-deliverables`, body),

  getDeliverable: (dealId: string, deliverableId: string) =>
    get<ProductionDeliverable>(`/deals/${dealId}/production-deliverables/${deliverableId}`),

  listVersions: (dealId: string, deliverableId: string) =>
    get<ProductionVersionList>(`/deals/${dealId}/production-deliverables/${deliverableId}/versions`),

  createVersion: (
    dealId: string,
    deliverableId: string,
    body: ApiSchema<'DeliverableVersionCreate'>,
  ) => post<ProductionVersion>(
    `/deals/${dealId}/production-deliverables/${deliverableId}/versions`,
    body,
  ),

  getVersion: (dealId: string, deliverableId: string, versionId: string) =>
    get<ProductionVersionDetail>(versionPath(dealId, deliverableId, versionId)),

  startEvaluation: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    body: ApiSchema<'EvaluationCreate'>,
  ) => post<ProductionEvaluation>(
    `${versionPath(dealId, deliverableId, versionId)}/evaluations`,
    body,
  ),

  completeEvaluation: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    evaluationId: string,
    body: ApiSchema<'EvaluationComplete'>,
  ) => post<ProductionEvaluation>(
    `${versionPath(dealId, deliverableId, versionId)}/evaluations/${evaluationId}/complete`,
    body,
  ),

  addFinding: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    body: ApiSchema<'FindingCreate'>,
  ) => post<ProductionFinding>(
    `${versionPath(dealId, deliverableId, versionId)}/findings`,
    body,
  ),

  resolveFinding: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    findingId: string,
    body: ApiSchema<'FindingResolution'>,
  ) => post<ProductionFinding>(
    `${versionPath(dealId, deliverableId, versionId)}/findings/${findingId}/resolve`,
    body,
  ),

  startReview: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    body: ApiSchema<'ReviewSessionCreate'>,
  ) => post<ProductionReviewSession>(
    `${versionPath(dealId, deliverableId, versionId)}/review-sessions`,
    body,
  ),

  actOnReview: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    reviewId: string,
    body: ApiSchema<'ReviewSessionAction'>,
  ) => post<ProductionReviewSession>(
    `${versionPath(dealId, deliverableId, versionId)}/review-sessions/${reviewId}/action`,
    body,
  ),

  addCorrection: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    body: ApiSchema<'CorrectionCreate'>,
  ) => post<ProductionCorrection>(
    `${versionPath(dealId, deliverableId, versionId)}/corrections`,
    body,
  ),

  decideAcceptance: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    body: ApiSchema<'AcceptanceCreate'>,
  ) => post<ProductionAcceptance>(
    `${versionPath(dealId, deliverableId, versionId)}/acceptance`,
    body,
  ),

  getMetrics: (dealId: string, deliverableId: string, versionId: string) =>
    get<ProductionMetrics>(`${versionPath(dealId, deliverableId, versionId)}/metrics`),

  listExceptions: (
    dealId: string,
    params: {
      status?: 'open' | 'resolved';
      route?: 'system_production' | 'client_evidence' | 'professional_judgment';
    } = {},
  ) => get<ProductionException[]>(`/deals/${dealId}/production-exceptions`, params),

  resolveException: (
    dealId: string,
    exceptionId: string,
    body: ApiSchema<'ProductionExceptionResolve'>,
  ) => patch<ProductionException>(
    `/deals/${dealId}/production-exceptions/${exceptionId}/resolve`,
    body,
  ),

  recordDelegationSignal: (
    dealId: string,
    deliverableId: string,
    versionId: string,
    body: ApiSchema<'DelegationSignalCreate'>,
  ) => post<ProductionDelegationSignal>(
    `${versionPath(dealId, deliverableId, versionId)}/delegation-signal`,
    body,
  ),

  listCostRates: (workspaceId: string) =>
    get<ProductionCostRate[]>(`/workspaces/${workspaceId}/production-cost-rates`),

  createCostRate: (workspaceId: string, body: ApiSchema<'CostRateCreate'>) =>
    post<ProductionCostRate>(`/workspaces/${workspaceId}/production-cost-rates`, body),
};
