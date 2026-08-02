import { get, patch, post } from './client';

export type DealStage =
  | 'intake'
  | 'screening'
  | 'underwriting'
  | 'due_diligence'
  | 'committee'
  | 'approved'
  | 'declined'
  | 'closing'
  | 'closed'
  | 'archived';

export type DealStatus = 'active' | 'on_hold' | 'completed' | 'archived';
export type DealType =
  | 'acquisition'
  | 'refinance'
  | 'development'
  | 'disposition'
  | 'debt_placement'
  | 'asset_review';
export type AssetClass =
  | 'office'
  | 'retail'
  | 'industrial'
  | 'logistics'
  | 'multifamily'
  | 'hospitality'
  | 'self_storage'
  | 'data_center'
  | 'mixed_use'
  | 'land'
  | 'other';
export type ReviewStatus = 'unreviewed' | 'approved' | 'corrected' | 'rejected';
export type FirmIntelligenceRecordType =
  | 'decision'
  | 'assumption'
  | 'benchmark'
  | 'risk'
  | 'criteria'
  | 'relationship'
  | 'outcome';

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

export interface Deal {
  deal_id: string;
  workspace_id: string;
  property_id: string | null;
  deal_code: string | null;
  name: string;
  deal_type: string;
  stage: DealStage;
  status: DealStatus;
  currency: string;
  target_price: string | number | null;
  as_of_date: string | null;
  target_close_date: string | null;
  assigned_user_id: string | null;
  metadata: Record<string, unknown>;
  created_by_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Property {
  property_id: string;
  workspace_id: string;
  property_code: string | null;
  name: string;
  asset_class: string;
  status: string;
  address: {
    line_1: string | null;
    line_2: string | null;
    city: string | null;
    region: string | null;
    postal_code: string | null;
    country_code: string | null;
  };
  gross_leasable_area: string | number | null;
  area_unit: 'sqm' | 'sqft' | null;
  currency: string;
  metadata: Record<string, unknown>;
  created_by_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface DealPropertyCreate {
  name: string;
  asset_class: AssetClass;
  property_code?: string;
  status?: 'active' | 'under_contract' | 'owned' | 'disposed' | 'archived';
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  region?: string;
  postal_code?: string;
  country_code?: string;
  gross_leasable_area?: string | number;
  area_unit?: 'sqm' | 'sqft';
  currency?: string;
  metadata?: Record<string, unknown>;
}

export interface DealCreate {
  workspace_id: string;
  name: string;
  deal_type: DealType;
  property_id?: string;
  property?: DealPropertyCreate;
  deal_code?: string;
  stage?: DealStage;
  status?: DealStatus;
  currency?: string;
  target_price?: string | number;
  as_of_date?: string;
  target_close_date?: string;
  assigned_user_id?: string;
  metadata?: Record<string, unknown>;
}

export interface DealDocument {
  document_id: string;
  deal_id: string;
  vault_file_id: string;
  filename: string;
  file_format: string;
  file_version: number;
  document_kind: string;
  source_party: string | null;
  as_of_date: string | null;
  effective_date: string | null;
  extraction_status: string;
  review_status: string;
  is_primary: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface DealVariance {
  variance_id: string;
  deal_id: string;
  source_document_id: string | null;
  category: string;
  canonical_key: string | null;
  left: { label: string; value: unknown };
  right: { label: string; value: unknown };
  difference_amount: string | number | null;
  difference_percent: string | number | null;
  financial_impact: string | number | null;
  currency: string | null;
  materiality: 'material' | 'review' | 'unassessed';
  status: 'open' | 'resolved' | 'dismissed';
  resolution: string | null;
  resolved_by_user_id: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DiligenceIssue {
  issue_id: string;
  deal_id: string;
  source_variance_id: string | null;
  title: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'in_review' | 'resolved' | 'dismissed';
  description: string;
  impact: string | null;
  recommendation: string | null;
  evidence: Array<Record<string, unknown>>;
  owner_user_id: string | null;
  due_date: string | null;
  resolution: string | null;
  resolved_by_user_id: string | null;
  resolved_at: string | null;
  created_by_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreTableRow {
  id: string;
  review_status: ReviewStatus;
  source_locator: SourceLocator;
  confidence: number | null;
  [key: string]: unknown;
}

export interface UnderwritingRun {
  run_id: string;
  deal_id: string;
  status: string;
  source_snapshot: Record<string, unknown>;
  assumptions: Record<string, unknown>;
  readiness: Record<string, unknown>;
  metrics: Record<string, unknown>;
  warnings: string[];
  variance_override_reason: string | null;
  model_artifact_id: string | null;
  error: string | null;
  created_by_user_id: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export interface UnderwritingRunRequest {
  purchase_price?: string | number;
  cap_rate: string | number;
  annual_rate: string | number;
  vacancy_rate?: string | number;
  gpr_annual?: string | number;
  other_income?: string | number;
  opex_taxes?: string | number;
  opex_insurance?: string | number;
  opex_utilities?: string | number;
  opex_maintenance?: string | number;
  opex_other?: string | number;
  mgmt_fee_rate?: string | number;
  reserves?: string | number;
  max_ltv?: string | number;
  min_dscr?: string | number;
  min_debt_yield?: string | number;
  amort_years?: number;
  variance_override_reason?: string;
  diligence_override_reason?: string;
  downside_rent_delta?: string | number;
  downside_vacancy_delta?: string | number;
  downside_opex_delta?: string | number;
  downside_cap_delta?: string | number;
  upside_rent_delta?: string | number;
  upside_vacancy_delta?: string | number;
  upside_opex_delta?: string | number;
  upside_cap_delta?: string | number;
}

export interface DecisionPackage {
  package_id: string;
  deal_id: string;
  underwriting_run_id: string;
  status: string;
  recommendation: string;
  executive_summary: string;
  investment_thesis: string[];
  key_risks: Array<Record<string, unknown>>;
  conditions: string[];
  memo_artifact_id: string | null;
  error: string | null;
  submitted_by_user_id: string;
  submitted_at: string | null;
  finalized_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApprovalCheckpoint {
  checkpoint_id: string;
  sequence: number;
  name: string;
  required_role: string | null;
  assigned_user_id: string;
  status: 'pending' | 'approved' | 'declined' | 'conditional';
  decision_note: string | null;
  conditions: string[];
  decided_by_user_id: string | null;
  decided_at: string | null;
}

export interface InvestmentDecision {
  decision_id: string;
  decision_package_id: string;
  underwriting_run_id: string;
  decision: 'approved' | 'declined' | 'conditional';
  rationale: string;
  conditions: string[];
  decided_by_user_id: string;
  decided_at: string;
}

export interface ArtifactSummary {
  artifact_id: string;
  deal_id: string | null;
  title: string;
  format: string;
  size_bytes: number;
  download_url: string | null;
  metadata?: Record<string, unknown>;
}

export interface DecisionPackageCreate {
  underwriting_run_id: string;
  recommendation: 'approve' | 'decline' | 'conditional';
  executive_summary: string;
  investment_thesis: string[];
  key_risks: Array<{
    risk: string;
    severity: 'low' | 'moderate' | 'high' | 'critical';
    mitigant: string;
  }>;
  conditions?: string[];
  checkpoints: Array<{
    name: string;
    required_role?: string;
    assigned_user_id: string;
  }>;
}

export interface FirmIntelligenceRecord {
  record_id: string;
  workspace_id: string;
  deal_id: string | null;
  record_type: FirmIntelligenceRecordType;
  title: string;
  summary: string;
  content: Record<string, unknown>;
  source_links: Record<string, unknown>;
  tags: string[];
  asset_class: string | null;
  deal_type: string | null;
  location: {
    city: string | null;
    region: string | null;
    country_code: string | null;
  };
  effective_at: string;
  created_by_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface DealDetail {
  deal: Deal;
  property: Property | null;
  summary: DealTransactionSummary;
}

export interface DealTransactionSummary {
  document_count: number;
  documents_pending_extraction: number;
  documents_pending_review: number;
  table_review: Record<'rent_roll' | 'operating_statement' | 'leases', {
    total: number;
    reviewed: number;
    pending: number;
    rejected: number;
  }>;
  open_variance_count: number;
  open_material_variance_count: number;
  open_diligence_issue_count: number;
  open_blocking_issue_count: number;
  deal_data_ready: boolean;
  latest_underwriting: {
    run_id: string;
    status: string;
    model_artifact_id: string | null;
    completed_at: string | null;
  } | null;
  latest_decision_package: {
    package_id: string;
    status: string;
    recommendation: string;
    memo_artifact_id: string | null;
  } | null;
  final_decision: {
    decision_id: string;
    decision: 'approved' | 'declined' | 'conditional';
    decided_at: string;
  } | null;
}

export type DealAnalysisKind =
  | 'rent-roll'
  | 'operating-statement'
  | 'leases';

export const creApi = {
  createDeal: (body: DealCreate) =>
    post<{ deal: Deal; property: Property | null }>('/deals', body),

  listDeals: (workspaceId: string, params?: { stage?: DealStage; status?: DealStatus }) =>
    get<{ count: number; deals: Deal[] }>('/deals', {
      workspace_id: workspaceId,
      limit: 200,
      ...params,
    }),

  getDeal: (dealId: string) =>
    get<DealDetail>(`/deals/${dealId}`),

  listDocuments: (dealId: string) =>
    get<{ count: number; documents: DealDocument[] }>(`/deals/${dealId}/documents`),

  listTable: (dealId: string, kind: DealAnalysisKind) =>
    get<{ deal_id: string; row_count: number; rows: CreTableRow[] }>(
      `/deals/${dealId}/tables/${kind}`,
    ),

  reviewTableRow: (
    dealId: string,
    kind: DealAnalysisKind,
    rowId: string,
    reviewStatus: ReviewStatus,
    changes: Record<string, unknown> = {},
  ) =>
    patch<{ row: CreTableRow }>(
      `/deals/${dealId}/tables/${kind}/${rowId}`,
      { review_status: reviewStatus, ...changes },
    ),

  reviewTableRows: (
    dealId: string,
    kind: DealAnalysisKind,
    rowIds: string[],
    reviewStatus: ReviewStatus,
  ) =>
    post<{
      deal_id: string;
      review_status: ReviewStatus;
      row_count: number;
      rows: CreTableRow[];
    }>(
      `/deals/${dealId}/tables/${kind}/review`,
      { row_ids: rowIds, review_status: reviewStatus },
    ),

  listVariances: (dealId: string, status?: DealVariance['status']) =>
    get<{ count: number; variances: DealVariance[] }>(
      `/deals/${dealId}/variances`,
      { status },
    ),

  resolveVariance: (
    dealId: string,
    varianceId: string,
    status: 'resolved' | 'dismissed',
    resolution: string,
  ) =>
    patch<{ variance: DealVariance }>(
      `/deals/${dealId}/variances/${varianceId}`,
      { status, resolution },
    ),

  listDiligenceIssues: (
    dealId: string,
    params?: { status?: DiligenceIssue['status']; severity?: DiligenceIssue['severity'] },
  ) =>
    get<{ count: number; issues: DiligenceIssue[] }>(
      `/deals/${dealId}/diligence/issues`,
      params,
    ),

  updateDiligenceIssue: (
    dealId: string,
    issueId: string,
    body: Partial<Pick<DiligenceIssue, 'status' | 'severity' | 'resolution'>>,
  ) =>
    patch<{ issue: DiligenceIssue }>(
      `/deals/${dealId}/diligence/issues/${issueId}`,
      body,
    ),

  syncDiligenceIssues: (dealId: string) =>
    post<{ deal_id: string; changed: number }>(
      `/deals/${dealId}/diligence/issues/sync`,
    ),

  listUnderwritingRuns: (dealId: string) =>
    get<{ count: number; runs: UnderwritingRun[] }>(
      `/deals/${dealId}/underwriting/runs`,
    ),

  createUnderwritingRun: (dealId: string, body: UnderwritingRunRequest) =>
    post<{
      run: UnderwritingRun;
      scenarios: Array<{
        scenario_id: string;
        scenario_name: string;
        assumptions: Record<string, unknown>;
        metrics: Record<string, unknown>;
      }>;
      artifact: ArtifactSummary;
    }>(`/deals/${dealId}/underwriting/runs`, body),

  getUnderwritingRun: (dealId: string, runId: string) =>
    get<{
      run: UnderwritingRun;
      scenarios: Array<{
        scenario_id: string;
        scenario_name: string;
        assumptions: Record<string, unknown>;
        metrics: Record<string, unknown>;
      }>;
      artifact: ArtifactSummary | null;
    }>(`/deals/${dealId}/underwriting/runs/${runId}`),

  listDecisionPackages: (dealId: string) =>
    get<{ count: number; packages: DecisionPackage[] }>(
      `/deals/${dealId}/decision-packages`,
    ),

  createDecisionPackage: (dealId: string, body: DecisionPackageCreate) =>
    post<{
      package: DecisionPackage;
      checkpoints: ApprovalCheckpoint[];
      artifact: ArtifactSummary;
    }>(`/deals/${dealId}/decision-packages`, body),

  getDecisionPackage: (dealId: string, packageId: string) =>
    get<{
      package: DecisionPackage;
      checkpoints: ApprovalCheckpoint[];
      decision: InvestmentDecision | null;
      artifact: ArtifactSummary | null;
    }>(`/deals/${dealId}/decision-packages/${packageId}`),

  decideCheckpoint: (
    dealId: string,
    packageId: string,
    checkpointId: string,
    body: {
      decision: 'approved' | 'declined' | 'conditional';
      note: string;
      conditions?: string[];
    },
  ) =>
    patch<{ package: DecisionPackage; checkpoint: ApprovalCheckpoint }>(
      `/deals/${dealId}/decision-packages/${packageId}/checkpoints/${checkpointId}`,
      body,
    ),

  finalizeDecisionPackage: (
    dealId: string,
    packageId: string,
    body: {
      decision: 'approved' | 'declined' | 'conditional';
      rationale: string;
      conditions?: string[];
    },
  ) =>
    post<{ package: DecisionPackage; decision: InvestmentDecision }>(
      `/deals/${dealId}/decision-packages/${packageId}/finalize`,
      body,
    ),

  listFirmIntelligence: (params?: {
    workspace_id?: string;
    record_type?: FirmIntelligenceRecordType;
    deal_id?: string;
    asset_class?: string;
    q?: string;
    limit?: number;
  }) =>
    get<{ count: number; records: FirmIntelligenceRecord[] }>(
      '/firm-intelligence/records',
      params as Record<string, unknown>,
    ),

  getFirmIntelligenceRecord: (recordId: string) =>
    get<{ record: FirmIntelligenceRecord }>(
      `/firm-intelligence/records/${recordId}`,
    ),

  recordDealOutcome: (
    dealId: string,
    body: {
      summary: string;
      actual_metrics: Record<string, number>;
      status: 'on_plan' | 'outperforming' | 'underperforming' | 'realized';
      source_links?: Record<string, unknown>;
      tags?: string[];
      effective_at?: string;
    },
  ) =>
    post<{ record: FirmIntelligenceRecord }>(`/deals/${dealId}/outcomes`, body),
};
