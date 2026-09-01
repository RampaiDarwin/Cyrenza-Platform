import { get, patch, post } from './client';
import type { ApiOperation, ApiSchema } from './contract';

export type Deal = ApiSchema<'DealResponse'>;
export type DealStage = Deal['stage'];
export type DealStatus = Deal['status'];
export type DealType = Deal['deal_type'];
export type DealCreate = ApiSchema<'DealCreate'>;
export type DealContract = ApiSchema<'DealContractResponse'>;
export type DealDetail = ApiSchema<'DealDetailResponse'>;
export type DealListItem = ApiSchema<'DealListItemResponse'>;
export type DealListContract = ApiSchema<'DealListResponse'>;
export type DealListParams = Omit<NonNullable<
  ApiOperation<'list_deals_v1_deals_get'>['parameters']['query']
>, 'workspace_id'>;

export type Property = ApiSchema<'PropertyResponse'>;
export type AssetClass = Property['asset_class'];

export type FirmStandardListContract = ApiSchema<'FirmStandardListResponse'>;
export type FirmStandardDetailContract = ApiSchema<'FirmStandardDetailResponse'>;
export type FirmIntelligenceDimensionsContract = ApiSchema<'FirmIntelligenceDimensionsResponse'>;
export type StandardCandidate = ApiSchema<'StandardCandidateResponse'>;
export type StandardCandidateListContract = ApiSchema<'StandardCandidateListResponse'>;
export type StandardCandidateEnvelope = ApiSchema<'StandardCandidateEnvelope'>;
export type StandardCandidatePromotionContract = ApiSchema<'StandardCandidatePromotionResponse'>;
export type DealPrecedentListContract = ApiSchema<'DealPrecedentListResponse'>;
export type DealPrecedentDetailContract = ApiSchema<'DealPrecedentDetailResponse'>;
export type PerformanceLearningListContract = ApiSchema<'PerformanceLearningListResponse'>;
export type PerformanceLearningDetailContract = ApiSchema<'PerformanceLearningDetailResponse'>;

export type FirmStandardListParams = NonNullable<
  ApiOperation<'list_firm_standards_v1_firm_intelligence_standards_get'>['parameters']['query']
>;
export type StandardCandidateListParams = NonNullable<
  ApiOperation<'list_firm_standard_candidates_v1_firm_intelligence_standard_candidates_get'>['parameters']['query']
>;
export type DealPrecedentListParams = NonNullable<
  ApiOperation<'list_deal_precedent_v1_firm_intelligence_precedent_get'>['parameters']['query']
>;
export type PerformanceLearningListParams = NonNullable<
  ApiOperation<'list_performance_learning_v1_firm_intelligence_performance_get'>['parameters']['query']
>;

export const creApi = {
  getDealContract: (workspaceId: string) =>
    get<DealContract>('/deals/contract', { workspace_id: workspaceId }),

  listProperties: (workspaceId: string) =>
    get<ApiSchema<'PropertyListResponse'>>('/properties', {
      workspace_id: workspaceId,
      limit: 200,
    }),

  createDeal: (body: DealCreate) =>
    post<ApiSchema<'DealMutationResponse'>>('/deals', body),

  listDeals: (workspaceId: string, params: DealListParams = {}) =>
    get<DealListContract>('/deals', {
      workspace_id: workspaceId,
      limit: 50,
      ...params,
    }),

  getDeal: (dealId: string) => get<DealDetail>(`/deals/${dealId}`),

  updateDeal: (dealId: string, body: ApiSchema<'DealUpdate'>) =>
    patch<ApiSchema<'DealUpdateResponse'>>(`/deals/${dealId}`, body),

  linkDocument: (dealId: string, body: ApiSchema<'DealDocumentCreate'>) =>
    post<ApiSchema<'DealDocumentEnvelope'>>(`/deals/${dealId}/documents`, body),

  getFirmIntelligenceDimensions: () =>
    get<FirmIntelligenceDimensionsContract>('/firm-intelligence/dimensions'),

  listFirmStandards: (params: FirmStandardListParams = {}) =>
    get<FirmStandardListContract>(
      '/firm-intelligence/standards',
      params as Record<string, unknown>,
    ),

  getFirmStandard: (standardId: string) =>
    get<FirmStandardDetailContract>(`/firm-intelligence/standards/${standardId}`),

  listStandardCandidates: (params: StandardCandidateListParams = {}) =>
    get<StandardCandidateListContract>(
      '/firm-intelligence/standard-candidates',
      params as Record<string, unknown>,
    ),

  createStandardCandidate: (body: ApiSchema<'StandardCandidateCreate'>) =>
    post<StandardCandidateEnvelope>('/firm-intelligence/standard-candidates', body),

  getStandardCandidate: (candidateId: string) =>
    get<StandardCandidateEnvelope>(
      `/firm-intelligence/standard-candidates/${candidateId}`,
    ),

  reviewStandardCandidate: (
    candidateId: string,
    body: ApiSchema<'StandardCandidateDecision'>,
  ) => post<StandardCandidateEnvelope>(
    `/firm-intelligence/standard-candidates/${candidateId}/decision`,
    body,
  ),

  promoteStandardCandidate: (
    candidateId: string,
    body: ApiSchema<'StandardCandidatePromotion'>,
  ) => post<StandardCandidatePromotionContract>(
    `/firm-intelligence/standard-candidates/${candidateId}/promote`,
    body,
  ),

  listDealPrecedent: (params: DealPrecedentListParams = {}) =>
    get<DealPrecedentListContract>(
      '/firm-intelligence/precedent',
      params as Record<string, unknown>,
    ),

  getDealPrecedent: (precedentId: string) =>
    get<DealPrecedentDetailContract>(
      `/firm-intelligence/precedent/${precedentId}`,
    ),

  listPerformanceLearning: (params: PerformanceLearningListParams = {}) =>
    get<PerformanceLearningListContract>(
      '/firm-intelligence/performance',
      params as Record<string, unknown>,
    ),

  getPerformanceLearning: (performanceId: string) =>
    get<PerformanceLearningDetailContract>(
      `/firm-intelligence/performance/${performanceId}`,
    ),

};
