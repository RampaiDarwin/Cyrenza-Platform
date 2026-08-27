import { del, download, get, patch, post, put } from './client';
import type { ApiOperation, ApiSchema } from './contract';

export type Deal = ApiSchema<'DealResponse'>;
export type DealStage = Deal['stage'];
export type DealStatus = Deal['status'];
export type DealType = Deal['deal_type'];
export type Property = ApiSchema<'PropertyResponse'>;
export type AssetClass = Property['asset_class'];
export type ReviewStatus = ApiSchema<'CoreReviewRowResponse'>['review_status'];
export type FirmIntelligenceRecordType = ApiSchema<'FirmIntelligenceRecordResponse'>['record_type'];
type FirmIntelligenceQuery = NonNullable<
  ApiOperation<'list_firm_intelligence_records_v1_firm_intelligence_records_get'>['parameters']['query']
>;
export type FirmIntelligenceFamily = NonNullable<FirmIntelligenceQuery['family']>;

export interface SourceLocator {
  filename?: string;
  source_file_name?: string;
  document_name?: string;
  sheet?: string;
  page?: number;
  table?: number;
  normalized_row?: number;
  cell?: string;
  [key: string]: unknown;
}

export type DealPropertyCreate = ApiSchema<'DealPropertyCreate'>;
export type DealCreate = ApiSchema<'DealCreate'>;
export type DealContract = ApiSchema<'DealContractResponse'>;

export type DealDocument = ApiSchema<'DealDocumentResponse'>;
export type DealVariance = ApiSchema<'DealVarianceResponse'>;
export type DiligenceIssue = ApiSchema<'DiligenceIssueResponse'>;

export type CreTableRow = ApiSchema<'CoreReviewRowResponse'>;

export type DealReviewColumnKind = 'text' | 'money' | 'percent' | 'date' | 'area';

export type DealReviewColumn = ApiSchema<'ReviewColumnResponse'>;
export type DealReviewSchemaView = ApiSchema<'ReviewViewResponse'>;
export type DealReviewSchema = ApiSchema<'ReviewSchemaResponse'>;

export type UnderwritingRun = ApiSchema<'AnalysisRunResponse'>;
export type UnderwritingRunRequest = ApiSchema<'UnderwritingRunRequest'>;
export type UnderwritingInputField = ApiSchema<'AnalysisInputFieldResponse'>;
export type UnderwritingInputSchema = ApiSchema<'AnalysisInputSchemaResponse'>;

export type DecisionPackage = ApiSchema<'DecisionPackageResponse'>;
export type ApprovalCheckpoint = ApiSchema<'ApprovalCheckpointResponse'>;
export type InvestmentDecision = ApiSchema<'InvestmentDecisionResponse'>;
export type ArtifactSummary = ApiSchema<'AnalysisArtifactResponse'>;
export type DecisionPackageCreate = ApiSchema<'DecisionPackageCreate'>;
export type DecisionAuthority = ApiSchema<'DecisionAuthorityResponse'>;
export type FirmIntelligenceRecord = ApiSchema<'FirmIntelligenceRecordResponse'>;
export type DealListItem = ApiSchema<'DealListItemResponse'>;
export type DealListResponse = ApiSchema<'DealListResponse'>;
export type ProfessionalAttention = ApiSchema<'ProfessionalAttentionResponse'>;
export type DealCommercialContextContract = ApiSchema<'DealCommercialContextEnvelope'>;
export type DealActivityContract = ApiSchema<'DealActivityResponse'>;
export type DealRoomContract = ApiSchema<'DealRoomResponse'>;

export type DealOperatingSnapshot = ApiSchema<'DealOperatingSnapshotResponse'>;
export type DealEvidenceReadiness = ApiSchema<'DealEvidenceReadinessResponse'>;
export type DealNextAction = ApiSchema<'DealNextActionResponse'>;
export type DealBrief = ApiSchema<'DealBriefResponse'>;

export type DealDetail = ApiSchema<'DealDetailResponse'>;
export type DealCapabilities = ApiSchema<'DealCapabilitiesResponse'>;
export type DealTransactionSummary = ApiSchema<'DealTransactionSummaryResponse'>;

export type DealAnalysisKind =
  | 'rent-roll'
  | 'operating-statement'
  | 'leases';

export type DealListParams = Omit<NonNullable<
  ApiOperation<'list_deals_v1_deals_get'>['parameters']['query']
>, 'workspace_id'>;
export type DealActivityParams = NonNullable<
  ApiOperation<'get_deal_activity_v1_deals__deal_id__activity_get'>['parameters']['query']
>;
export type DealRoomParams = NonNullable<
  ApiOperation<'get_deal_room_v1_deals__deal_id__deal_room_get'>['parameters']['query']
>;

export interface CreTableListParams {
  deal_document_id?: string;
  review_status?: ReviewStatus;
  occupancy_status?: string;
  statement_basis?: 'actual' | 'budget' | 'pro_forma';
  normalized_category?: string;
  record_type?: 'base_lease' | 'amendment' | 'current_effective';
  is_current?: boolean;
  q?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  offset?: number;
  limit?: number;
}

export type CreTableResponse = ApiSchema<'TableRowsResponse'>;

export interface FirmIntelligenceListParams {
  workspace_id?: string;
  family?: FirmIntelligenceFamily;
  record_type?: FirmIntelligenceRecordType;
  record_types?: FirmIntelligenceRecordType[];
  deal_id?: string;
  asset_class?: string;
  deal_type?: string;
  decision?: 'approved' | 'declined' | 'conditional';
  city?: string;
  region?: string;
  country_code?: string;
  effective_from?: string;
  effective_to?: string;
  q?: string;
  sort?: 'newest' | 'oldest';
  offset?: number;
  limit?: number;
}

export type FirmIntelligenceListResponse = ApiSchema<'FirmIntelligenceRecordListResponse'>;

export function serializeFirmIntelligenceParams(params: Record<string, unknown>): string {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      value.forEach((item) => query.append(key, String(item)));
      return;
    }

    query.append(key, String(value));
  });

  return query.toString();
}

export type DealListContract = ApiSchema<'DealListResponse'>;
export type DealDetailContract = ApiSchema<'DealDetailResponse'>;
export type DealBriefContract = ApiSchema<'DealBriefEnvelope'>;
export type DealCapabilitiesContract = ApiSchema<'DealCapabilitiesResponse'>;
export type DealPropertyLinkContract = ApiSchema<'DealPropertyLinkResponse'>;
export type DealPropertyLinkListContract = ApiSchema<'DealPropertyLinkListResponse'>;
export type ProfessionalWorkContract = ApiSchema<'ProfessionalWorkContractResponse'>;
export type ProfessionalWorkSummary = ApiSchema<'ProfessionalWorkSummaryResponse'>;
export type ProfessionalWorkDetail = ApiSchema<'ProfessionalWorkDetailResponse'>;
export type ProfessionalWorkListContract = ApiSchema<'ProfessionalWorkListResponse'>;
export type ProfessionalWorkEnvelope = ApiSchema<'ProfessionalWorkEnvelope'>;
export type ProfessionalWorkRevision = ApiSchema<'ProfessionalWorkRevisionResponse'>;
export type ReviewSchemaContract = ApiSchema<'ReviewSchemaResponse'>;
export type CoreTableRowsContract = ApiSchema<'TableRowsResponse'>;
export type NativeReviewTableContract = ApiSchema<'NativeReviewTableResponse'>;
export type NativeReviewRowContract = ApiSchema<'NativeReviewRowResponse'>;
export type AnalysisInputSchemaContract = ApiSchema<'AnalysisInputSchemaResponse'>;
export type AnalysisRunListContract = ApiSchema<'AnalysisRunListResponse'>;
export type AnalysisRunDetailContract = ApiSchema<'AnalysisRunDetailResponse'>;
export type DecisionPackageListContract = ApiSchema<'DecisionPackageListResponse'>;
export type DecisionPackageDetailContract = ApiSchema<'DecisionPackageDetailResponse'>;
export type DecisionActivityContract = ApiSchema<'DecisionActivityResponse'>;
export type OutcomeInputSchemaContract = ApiSchema<'OutcomeInputSchemaResponse'>;
export type FirmIntelligenceListContract = ApiSchema<'FirmIntelligenceRecordListResponse'>;
export type FirmStandardListContract = ApiSchema<'FirmStandardListResponse'>;
export type FirmStandardDetailContract = ApiSchema<'FirmStandardDetailResponse'>;
export type FirmIntelligenceDimensionsContract = ApiSchema<'FirmIntelligenceDimensionsResponse'>;
export type StandardCandidate = ApiSchema<'StandardCandidateResponse'>;
export type StandardCandidateListContract = ApiSchema<'StandardCandidateListResponse'>;
export type StandardCandidateEnvelope = ApiSchema<'StandardCandidateEnvelope'>;
export type StandardCandidatePromotionContract = ApiSchema<'StandardCandidatePromotionResponse'>;
export type UnderwritingPrecedentListContract = ApiSchema<'UnderwritingPrecedentListResponse'>;
export type UnderwritingPrecedentDetailContract = ApiSchema<'UnderwritingPrecedentDetailResponse'>;
export type OutcomeComparisonListContract = ApiSchema<'OutcomeComparisonListResponse'>;
export type OutcomeComparisonContract = ApiSchema<'OutcomeComparisonResponse'>;
export type ComparablePrecedentListContract = ApiSchema<'ComparablePrecedentListResponse'>;
export type DealPrecedentListContract = ApiSchema<'DealPrecedentListResponse'>;
export type DealPrecedentDetailContract = ApiSchema<'DealPrecedentDetailResponse'>;
export type PerformanceLearningListContract = ApiSchema<'PerformanceLearningListResponse'>;
export type PerformanceLearningDetailContract = ApiSchema<'PerformanceLearningDetailResponse'>;
export type DealPrecedentListParams = NonNullable<
  ApiOperation<'list_deal_precedent_v1_firm_intelligence_precedent_get'>['parameters']['query']
>;
export type PerformanceLearningListParams = NonNullable<
  ApiOperation<'list_performance_learning_v1_firm_intelligence_performance_get'>['parameters']['query']
>;
export type UnderwritingPrecedentListParams = NonNullable<
  ApiOperation<'list_underwriting_precedents_v1_firm_intelligence_underwriting_precedents_get'>['parameters']['query']
>;
export type OutcomeComparisonListParams = NonNullable<
  ApiOperation<'list_outcome_comparisons_v1_firm_intelligence_outcome_comparisons_get'>['parameters']['query']
>;
export type ComparablePrecedentListParams = NonNullable<
  ApiOperation<'list_comparable_precedents_v1_deals__deal_id__comparable_precedents_get'>['parameters']['query']
>;
export type FirmStandardListParams = NonNullable<
  ApiOperation<'list_firm_standards_v1_firm_intelligence_standards_get'>['parameters']['query']
>;
export type StandardCandidateListParams = NonNullable<
  ApiOperation<'list_firm_standard_candidates_v1_firm_intelligence_standard_candidates_get'>['parameters']['query']
>;
export type TabularReviewListContract = ApiSchema<'TabularReviewListResponse'>;
export type TabularReviewContract = ApiSchema<'TabularReviewSummary'>;
export type TabularGridContract = ApiSchema<'TabularGridResponse'>;
export type TabularColumnContract = ApiSchema<'TabularColumnResponse'>;
export type TabularRowContract = ApiSchema<'TabularRowResponse'>;
export type TabularSourceContract = ApiSchema<'TabularSourceResponse'>;
export type TabularCellContract = ApiSchema<'TabularCellResponse'>;
export type TabularRunContract = ApiSchema<'TabularRunResponse'>;
export type TabularCommentContract = ApiSchema<'TabularCommentResponse'>;
export type TabularTemplateContract = ApiSchema<'TabularTemplateResponse'>;
export type TabularActivityContract = ApiSchema<'TabularActivityResponse'>;
export type TabularSchedulePositionContract = ApiSchema<'TabularSchedulePosition'>;
export type TabularRunEventName =
  | 'run_started'
  | 'cell_completed'
  | 'cell_failed'
  | 'run_failed'
  | 'run_cancelled'
  | 'run_completed';

export interface TabularRunEvent {
  run_id: string;
  review_id: string;
  sequence: number;
  cell_id?: string;
  row_id?: string;
  column_id?: string;
  completed_cells?: number;
  total_cells?: number;
  failed_cells?: number;
  skipped_cells?: number;
  status?: string;
  error?: string;
}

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

  getDeal: (dealId: string) =>
    get<DealDetailContract>(`/deals/${dealId}`),

  getDealCommercialContext: (dealId: string) =>
    get<DealCommercialContextContract>(`/deals/${dealId}/commercial-context`),

  getDealActivity: (dealId: string, params: DealActivityParams = {}) =>
    get<DealActivityContract>(`/deals/${dealId}/activity`, params),

  getDealRoom: (dealId: string, params: DealRoomParams = {}) =>
    get<DealRoomContract>(`/deals/${dealId}/deal-room`, params),

  updateDeal: (dealId: string, body: ApiSchema<'DealUpdate'>) =>
    patch<ApiSchema<'DealUpdateResponse'>>(`/deals/${dealId}`, body),

  deleteDeal: (dealId: string) =>
    del<void>(`/deals/${dealId}`),

  setDealOrigin: (dealId: string, body: ApiSchema<'DealOriginCreate'>) =>
    put<DealCommercialContextContract>(`/deals/${dealId}/origin`, body),

  clearDealOrigin: (dealId: string) =>
    del<void>(`/deals/${dealId}/origin`),

  addDealParticipant: (dealId: string, body: ApiSchema<'DealParticipantCreate'>) =>
    post<DealCommercialContextContract>(`/deals/${dealId}/participants`, body),

  updateDealParticipant: (
    dealId: string,
    participantId: string,
    body: ApiSchema<'DealParticipantUpdate'>,
  ) => patch<DealCommercialContextContract>(
    `/deals/${dealId}/participants/${participantId}`,
    body,
  ),

  removeDealParticipant: (dealId: string, participantId: string) =>
    del<void>(`/deals/${dealId}/participants/${participantId}`),

  addDealCriticalDate: (dealId: string, body: ApiSchema<'DealCriticalDateCreate'>) =>
    post<DealCommercialContextContract>(`/deals/${dealId}/critical-dates`, body),

  updateDealCriticalDate: (
    dealId: string,
    criticalDateId: string,
    body: ApiSchema<'DealCriticalDateUpdate'>,
  ) => patch<DealCommercialContextContract>(
    `/deals/${dealId}/critical-dates/${criticalDateId}`,
    body,
  ),

  removeDealCriticalDate: (dealId: string, criticalDateId: string) =>
    del<void>(`/deals/${dealId}/critical-dates/${criticalDateId}`),

  getDealBrief: (dealId: string) =>
    get<DealBriefContract>(`/deals/${dealId}/brief`),

  getProfessionalWorkContract: () =>
    get<ProfessionalWorkContract>('/professional-work/contract'),

  listDealProperties: (dealId: string) =>
    get<DealPropertyLinkListContract>(`/deals/${dealId}/properties`),

  addDealProperty: (dealId: string, body: ApiSchema<'DealPropertyLinkCreate'>) =>
    post<ApiSchema<'DealPropertyLinkEnvelope'>>(`/deals/${dealId}/properties`, body),

  updateDealProperty: (
    dealId: string,
    propertyId: string,
    body: ApiSchema<'DealPropertyLinkPatch'>,
  ) => patch<ApiSchema<'DealPropertyLinkEnvelope'>>(
    `/deals/${dealId}/properties/${propertyId}`,
    body,
  ),

  removeDealProperty: (dealId: string, propertyId: string) =>
    del<void>(`/deals/${dealId}/properties/${propertyId}`),

  listProfessionalWork: (
    dealId: string,
    params: NonNullable<
      ApiOperation<'list_deal_professional_work_v1_deals__deal_id__professional_work_get'>['parameters']['query']
    > = {},
  ) => get<ProfessionalWorkListContract>(`/deals/${dealId}/professional-work`, params),

  createProfessionalWork: (dealId: string, body: ApiSchema<'ProfessionalWorkCreate'>) =>
    post<ProfessionalWorkEnvelope>(`/deals/${dealId}/professional-work`, body),

  getProfessionalWork: (dealId: string, professionalWorkId: string) =>
    get<ProfessionalWorkEnvelope>(
      `/deals/${dealId}/professional-work/${professionalWorkId}`,
    ),

  updateProfessionalWork: (
    dealId: string,
    professionalWorkId: string,
    body: ApiSchema<'ProfessionalWorkPatch'>,
  ) => patch<ProfessionalWorkEnvelope>(
    `/deals/${dealId}/professional-work/${professionalWorkId}`,
    body,
  ),

  listProfessionalWorkRevisions: (dealId: string, professionalWorkId: string) =>
    get<ProfessionalWorkRevision[]>(
      `/deals/${dealId}/professional-work/${professionalWorkId}/revisions`,
    ),

  attachProfessionalWorkComponent: (
    dealId: string,
    professionalWorkId: string,
    body: ApiSchema<'ProfessionalWorkComponentAttach'>,
  ) => post<ProfessionalWorkEnvelope>(
    `/deals/${dealId}/professional-work/${professionalWorkId}/components`,
    body,
  ),

  detachProfessionalWorkComponent: (
    dealId: string,
    professionalWorkId: string,
    componentLinkId: string,
  ) => del<void>(
    `/deals/${dealId}/professional-work/${professionalWorkId}/components/${componentLinkId}`,
  ),

  getDealReviewSchema: (dealId: string) =>
    get<ReviewSchemaContract>(`/deals/${dealId}/review-schema`),

  listDocuments: (dealId: string) =>
    get<ApiSchema<'DealDocumentListResponse'>>(`/deals/${dealId}/documents`),

  linkDocument: (
    dealId: string,
    body: ApiSchema<'DealDocumentCreate'>,
  ) => post<ApiSchema<'DealDocumentEnvelope'>>(
    `/deals/${dealId}/documents`,
    body,
  ),

  listTable: (dealId: string, kind: DealAnalysisKind, params: CreTableListParams = {}) =>
    get<CoreTableRowsContract>(
      `/deals/${dealId}/tables/${kind}`,
      params as Record<string, unknown>,
    ),

  reviewTableRow: (
    dealId: string,
    kind: DealAnalysisKind,
    rowId: string,
    reviewStatus: ReviewStatus,
    changes: Record<string, unknown> = {},
  ) =>
    patch<ApiSchema<'CoreReviewRowEnvelope'>>(
      `/deals/${dealId}/tables/${kind}/${rowId}`,
      { review_status: reviewStatus, ...changes },
    ),

  reviewTableRows: (
    dealId: string,
    kind: DealAnalysisKind,
    rowIds: string[],
    reviewStatus: ReviewStatus,
  ) =>
    post<ApiSchema<'CoreBulkReviewResponse'>>(
      `/deals/${dealId}/tables/${kind}/review`,
      { row_ids: rowIds, review_status: reviewStatus },
    ),

  listNativeReviewTable: (
    dealId: string,
    tableName: string,
    params: Pick<CreTableListParams, 'deal_document_id' | 'review_status' | 'q' | 'sort' | 'order' | 'offset' | 'limit'> = {},
  ) => get<NativeReviewTableContract>(
    `/deals/${dealId}/review-tables/${encodeURIComponent(tableName)}`,
    params as Record<string, unknown>,
  ),

  reviewNativeTableRow: (
    dealId: string,
    tableName: string,
    rowId: string,
    reviewStatus: ReviewStatus,
    values?: Record<string, unknown>,
  ) => patch<ApiSchema<'NativeReviewRowEnvelope'>>(
    `/deals/${dealId}/review-tables/${encodeURIComponent(tableName)}/${rowId}`,
    { review_status: reviewStatus, ...(values ? { values } : {}) },
  ),

  reviewNativeTableRows: (
    dealId: string,
    tableName: string,
    rowIds: string[],
    reviewStatus: 'approved' | 'rejected',
  ) => post<ApiSchema<'NativeBulkReviewResponse'>>(
    `/deals/${dealId}/review-tables/${encodeURIComponent(tableName)}/review`,
    { row_ids: rowIds, review_status: reviewStatus },
  ),

  listVariances: (dealId: string, status?: DealVariance['status']) =>
    get<ApiSchema<'DealVarianceListResponse'>>(
      `/deals/${dealId}/variances`,
      { status },
    ),

  resolveVariance: (
    dealId: string,
    varianceId: string,
    status: 'resolved' | 'dismissed',
    resolution: string,
  ) =>
    patch<ApiSchema<'DealVarianceEnvelope'>>(
      `/deals/${dealId}/variances/${varianceId}`,
      { status, resolution },
    ),

  listDiligenceIssues: (
    dealId: string,
    params: NonNullable<
      ApiOperation<'list_diligence_issues_v1_deals__deal_id__diligence_issues_get'>['parameters']['query']
    > = {},
  ) =>
    get<ApiSchema<'DiligenceIssueListResponse'>>(
      `/deals/${dealId}/diligence/issues`,
      params,
    ),

  createDiligenceIssue: (dealId: string, body: ApiSchema<'DiligenceIssueCreate'>) =>
    post<ApiSchema<'DiligenceIssueEnvelope'>>(
      `/deals/${dealId}/diligence/issues`,
      body,
    ),

  updateDiligenceIssue: (
    dealId: string,
    issueId: string,
    body: Partial<Pick<DiligenceIssue, 'status' | 'severity' | 'resolution'>>,
  ) =>
    patch<ApiSchema<'DiligenceIssueEnvelope'>>(
      `/deals/${dealId}/diligence/issues/${issueId}`,
      body,
    ),

  syncDiligenceIssues: (dealId: string) =>
    post<ApiSchema<'DiligenceSyncResponse'>>(
      `/deals/${dealId}/diligence/issues/sync`,
    ),

  listUnderwritingRuns: (dealId: string) =>
    get<AnalysisRunListContract>(
      `/deals/${dealId}/analysis/runs`,
    ),

  getUnderwritingInputSchema: (dealId: string) =>
    get<AnalysisInputSchemaContract>(
      `/deals/${dealId}/analysis/input-schema`,
    ),

  createUnderwritingRun: (dealId: string, body: UnderwritingRunRequest) =>
    post<AnalysisRunDetailContract>(`/deals/${dealId}/analysis/runs`, body),

  getUnderwritingRun: (dealId: string, runId: string) =>
    get<AnalysisRunDetailContract>(`/deals/${dealId}/analysis/runs/${runId}`),

  reviewUnderwritingRun: (
    dealId: string,
    runId: string,
    body: ApiSchema<'UnderwritingReviewRequest'>,
  ) =>
    post<ApiSchema<'AnalysisRunEnvelope'>>(
      `/deals/${dealId}/analysis/runs/${runId}/review`,
      body,
    ),

  listDecisionPackages: (
    dealId: string,
    params: NonNullable<
      ApiOperation<'list_decision_packages_v1_deals__deal_id__decision_packages_get'>['parameters']['query']
    > = {},
  ) => Object.keys(params).length > 0
    ? get<DecisionPackageListContract>(`/deals/${dealId}/decision-packages`, params)
    : get<DecisionPackageListContract>(`/deals/${dealId}/decision-packages`),

  getDecisionAuthority: (dealId: string, decisionGateType = 'final') =>
    get<DecisionAuthority>(
      `/deals/${dealId}/decision-authority`,
      { decision_gate_type: decisionGateType },
    ),

  createDecisionPackage: (dealId: string, body: DecisionPackageCreate) =>
    post<DecisionPackageDetailContract>(`/deals/${dealId}/decision-packages`, body),

  getDecisionPackage: (dealId: string, packageId: string) =>
    get<DecisionPackageDetailContract>(`/deals/${dealId}/decision-packages/${packageId}`),

  getDecisionActivity: (dealId: string, packageId: string) =>
    get<DecisionActivityContract>(
      `/deals/${dealId}/decision-packages/${packageId}/activity`,
    ),

  decideCheckpoint: (
    dealId: string,
    packageId: string,
    checkpointId: string,
    body: ApiSchema<'CheckpointDecision'>,
  ) =>
    patch<ApiSchema<'CheckpointDecisionResponse'>>(
      `/deals/${dealId}/decision-packages/${packageId}/checkpoints/${checkpointId}`,
      body,
    ),

  finalizeDecisionPackage: (
    dealId: string,
    packageId: string,
    body: ApiSchema<'FinalDecision'>,
  ) =>
    post<ApiSchema<'cyrenza__routers__cre_decisions__FinalDecisionResponse'>>(
      `/deals/${dealId}/decision-packages/${packageId}/finalize`,
      body,
    ),

  listFirmIntelligence: (params: FirmIntelligenceListParams = {}) =>
    get<FirmIntelligenceListContract>(
      '/firm-intelligence/records',
      params as Record<string, unknown>,
      { paramsSerializer: { serialize: serializeFirmIntelligenceParams } },
    ),

  listFirmStandards: (params: FirmStandardListParams = {}) =>
    get<FirmStandardListContract>(
      '/firm-intelligence/standards',
      params as Record<string, unknown>,
    ),

  getFirmIntelligenceDimensions: () =>
    get<FirmIntelligenceDimensionsContract>(
      '/firm-intelligence/dimensions',
    ),

  getFirmStandard: (policyVersionId: string) =>
    get<FirmStandardDetailContract>(
      `/firm-intelligence/standards/${policyVersionId}`,
    ),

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

  getFirmIntelligenceRecord: (recordId: string) =>
    get<ApiSchema<'FirmIntelligenceRecordEnvelope'>>(
      `/firm-intelligence/records/${recordId}`,
    ),

  recordDealOutcome: (
    dealId: string,
    body: ApiSchema<'DealOutcomeCreate'>,
  ) =>
    post<ApiSchema<'FirmIntelligenceRecordEnvelope'>>(`/deals/${dealId}/outcomes`, body),

  getDealOutcomeInputSchema: (dealId: string) =>
    get<OutcomeInputSchemaContract>(`/deals/${dealId}/outcomes/input-schema`),

  listUnderwritingPrecedents: (params: UnderwritingPrecedentListParams = {}) =>
    get<UnderwritingPrecedentListContract>('/firm-intelligence/underwriting-precedents', params as Record<string, unknown>),

  getUnderwritingPrecedent: (precedentId: string) =>
    get<UnderwritingPrecedentDetailContract>(
      `/firm-intelligence/underwriting-precedents/${precedentId}`,
    ),

  listOutcomeComparisons: (params: OutcomeComparisonListParams = {}) =>
    get<OutcomeComparisonListContract>('/firm-intelligence/outcome-comparisons', params as Record<string, unknown>),

  getOutcomeComparison: (recordId: string) =>
    get<OutcomeComparisonContract>(
      `/firm-intelligence/outcome-comparisons/${recordId}`,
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

  listComparablePrecedents: (dealId: string, params: ComparablePrecedentListParams = {}) =>
    get<ComparablePrecedentListContract>(`/deals/${dealId}/comparable-precedents`, params as Record<string, unknown>),

  listTabularReviews: (dealId: string, includeArchived = false) =>
    get<TabularReviewListContract>(`/deals/${dealId}/tabular-reviews`, {
      include_archived: includeArchived,
    }),

  createTabularReview: (dealId: string, body: ApiSchema<'TabularReviewCreate'>) =>
    post<TabularReviewContract>(`/deals/${dealId}/tabular-reviews`, body),

  getTabularReview: (dealId: string, reviewId: string) =>
    get<TabularReviewContract>(`/deals/${dealId}/tabular-reviews/${reviewId}`),

  getTabularSchedulePosition: (dealId: string, reviewId: string) =>
    get<TabularSchedulePositionContract>(
      `/deals/${dealId}/tabular-reviews/${reviewId}/position`,
    ),

  decideTabularScheduleAcceptance: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularScheduleAcceptance'>,
  ) => post<TabularSchedulePositionContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/acceptance`,
    body,
  ),

  updateTabularReview: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularReviewPatch'>,
  ) => patch<TabularReviewContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}`,
    body,
  ),

  archiveTabularReview: (dealId: string, reviewId: string) =>
    del<void>(`/deals/${dealId}/tabular-reviews/${reviewId}`),

  getTabularGrid: (
    dealId: string,
    reviewId: string,
    params: { offset?: number; limit?: number; search?: string } = {},
  ) => get<TabularGridContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/grid`,
    params,
  ),

  addTabularColumn: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularColumnCreate'>,
  ) => post<TabularColumnContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/columns`,
    body,
  ),

  deleteTabularColumn: (dealId: string, reviewId: string, columnId: string) =>
    del<void>(`/deals/${dealId}/tabular-reviews/${reviewId}/columns/${columnId}`),

  updateTabularColumn: (
    dealId: string,
    reviewId: string,
    columnId: string,
    body: ApiSchema<'TabularColumnPatch'>,
  ) => patch<TabularColumnContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/columns/${columnId}`,
    body,
  ),

  addTabularRow: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularRowCreate'>,
  ) => post<TabularRowContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/rows`,
    body,
  ),

  addTabularRowSource: (
    dealId: string,
    reviewId: string,
    rowId: string,
    body: ApiSchema<'TabularRowSourceCreate'>,
  ) => post<TabularSourceContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/rows/${rowId}/sources`,
    body,
  ),

  updateTabularRow: (
    dealId: string,
    reviewId: string,
    rowId: string,
    body: ApiSchema<'TabularRowPatch'>,
  ) => patch<TabularRowContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/rows/${rowId}`,
    body,
  ),

  deleteTabularRow: (dealId: string, reviewId: string, rowId: string) =>
    del<void>(`/deals/${dealId}/tabular-reviews/${reviewId}/rows/${rowId}`),

  removeTabularRowSource: (
    dealId: string,
    reviewId: string,
    rowId: string,
    sourceId: string,
  ) => del<void>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/rows/${rowId}/sources/${sourceId}`,
  ),

  updateTabularCell: (
    dealId: string,
    reviewId: string,
    cellId: string,
    body: ApiSchema<'TabularCellPatch'>,
  ) => patch<TabularCellContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/cells/${cellId}`,
    body,
  ),

  listTabularCellRevisions: (dealId: string, reviewId: string, cellId: string) =>
    get<ApiSchema<'TabularCellRevisionResponse'>[]>(
      `/deals/${dealId}/tabular-reviews/${reviewId}/cells/${cellId}/revisions`,
    ),

  reviewTabularCells: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularReviewAction'>,
  ) => post<ApiSchema<'TabularBulkActionResponse'>>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/review`,
    body,
  ),

  listTabularComments: (
    dealId: string,
    reviewId: string,
    status: 'open' | 'resolved' | 'all' = 'all',
  ) => get<TabularCommentContract[]>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/comments`,
    { status },
  ),

  createTabularComment: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularCommentCreate'>,
  ) => post<TabularCommentContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/comments`,
    body,
  ),

  resolveTabularComment: (dealId: string, reviewId: string, commentId: string) =>
    post<TabularCommentContract>(
      `/deals/${dealId}/tabular-reviews/${reviewId}/comments/${commentId}/resolve`,
    ),

  startTabularRun: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularRunCreate'>,
  ) => post<TabularRunContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/runs`,
    body,
  ),

  getTabularRun: (dealId: string, reviewId: string, runId: string) =>
    get<TabularRunContract>(
      `/deals/${dealId}/tabular-reviews/${reviewId}/runs/${runId}`,
    ),

  cancelTabularRun: (dealId: string, reviewId: string, runId: string) =>
    post<TabularRunContract>(
      `/deals/${dealId}/tabular-reviews/${reviewId}/runs/${runId}/cancel`,
    ),

  getTabularRunEventsUrl: (
    dealId: string,
    reviewId: string,
    runId: string,
    after = 0,
  ) => {
    const query = after > 0 ? `?after=${after}` : '';
    return `/api/backend/v1/deals/${encodeURIComponent(dealId)}`
      + `/tabular-reviews/${encodeURIComponent(reviewId)}`
      + `/runs/${encodeURIComponent(runId)}/events${query}`;
  },

  promoteTabularValue: (
    dealId: string,
    reviewId: string,
    body: ApiSchema<'TabularPromoteRequest'>,
  ) => post<ApiSchema<'TabularPromoteResponse'>>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/promote`,
    body,
  ),

  exportTabularReview: (dealId: string, reviewId: string) =>
    download(`/deals/${dealId}/tabular-reviews/${reviewId}/export`),

  listTabularActivity: (
    dealId: string,
    reviewId: string,
    params: { offset?: number; limit?: number } = {},
  ) => get<TabularActivityContract>(
    `/deals/${dealId}/tabular-reviews/${reviewId}/activity`,
    params,
  ),

  listTabularTemplates: (workspaceId: string) =>
    get<TabularTemplateContract[]>('/tabular-templates', {
      workspace_id: workspaceId,
    }),

  createTabularTemplate: (body: ApiSchema<'TabularTemplateCreate'>) =>
    post<TabularTemplateContract>('/tabular-templates', body),
};
