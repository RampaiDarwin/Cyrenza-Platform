const INTERNATIONAL_ENGLISH = 'en-GB';

const DEAL_TYPE_LABELS: Record<string, string> = {
  acquisition: 'Acquisition',
  refinance: 'Refinance',
  debt_placement: 'Debt placement',
  development: 'Development',
  lease_transaction: 'Lease transaction',
  disposition: 'Disposition',
  workout: 'Workout',
  asset_review: 'Asset review',
};

const ASSET_CLASS_LABELS: Record<string, string> = {
  office: 'Office',
  retail: 'Retail',
  industrial: 'Industrial',
  logistics: 'Logistics',
  multifamily: 'Multifamily',
  hospitality: 'Hospitality',
  self_storage: 'Self-storage',
  data_center: 'Data centre',
  mixed_use: 'Mixed-use',
  land: 'Land',
  other: 'Other',
};

const DOCUMENT_KIND_LABELS: Record<string, string> = {
  offering_memorandum: 'Offering memorandum',
  rent_roll: 'Rent roll',
  operating_statement: 'Operating statement',
  operating_metrics: 'Operating metrics',
  unit_mix: 'Unit mix',
  lease: 'Lease',
  lease_amendment: 'Lease amendment',
  lease_proposal: 'Lease proposal',
  heads_of_terms: 'Heads of terms',
  tax_statement: 'Tax statement',
  insurance: 'Insurance document',
  appraisal: 'Valuation / appraisal',
  environmental: 'Environmental report',
  property_condition: 'Property condition report',
  title: 'Title document',
  survey: 'Survey',
  zoning_report: 'Zoning report',
  purchase_sale_agreement: 'Purchase and sale agreement',
  loan_agreement: 'Loan agreement',
  loan_statement: 'Loan statement',
  lender_term_sheet: 'Lender term sheet',
  borrower_financials: 'Borrower financial statements',
  default_notice: 'Default notice',
  covenant_compliance: 'Covenant compliance certificate',
  modification_proposal: 'Modification proposal',
  construction_budget: 'Construction budget',
  development_programme: 'Development programme',
  draw_report: 'Draw report',
  leasing_report: 'Leasing report',
  capital_plan: 'Capital plan',
  sale_bids: 'Sale bids',
  broker_correspondence: 'Broker correspondence',
  other: 'Other evidence',
};

const DEAL_STAGE_LABELS: Record<string, string> = {
  intake: 'Intake',
  screening: 'Screening',
  underwriting: 'Underwriting',
  offer: 'Offer',
  under_contract: 'Under contract',
  due_diligence: 'Due diligence',
  committee: 'Committee',
  approved: 'Approved',
  declined: 'Declined',
  closing: 'Closing',
  closed: 'Closed',
  passed: 'Passed',
  identified: 'Identified',
  sizing: 'Sizing',
  lender_market: 'Lender market',
  credit: 'Credit',
  commitment: 'Commitment',
  funded: 'Funded',
  mandate: 'Mandate',
  lender_outreach: 'Lender outreach',
  term_sheets: 'Term sheets',
  lender_selection: 'Lender selection',
  opportunity: 'Opportunity',
  site_control: 'Site control',
  feasibility: 'Feasibility',
  predevelopment: 'Pre-development',
  entitlements: 'Entitlements',
  design: 'Design',
  financing: 'Financing',
  construction: 'Construction',
  lease_up: 'Lease-up',
  stabilized: 'Stabilised',
  completed: 'Completed',
  requirement: 'Requirement',
  market_search: 'Market search',
  touring: 'Touring',
  proposals: 'Proposals',
  loi: 'LOI',
  lease_negotiation: 'Lease negotiation',
  executed: 'Executed',
  commenced: 'Commenced',
  hold_sell: 'Hold / Sell',
  preparation: 'Preparation',
  marketed: 'Marketed',
  bids: 'Bids',
  bafo: 'BAFO',
  buyer_selected: 'Buyer selected',
  withdrawn: 'Withdrawn',
  watchlist: 'Watchlist',
  triggered: 'Triggered',
  assessment: 'Assessment',
  strategy: 'Strategy',
  negotiation: 'Negotiation',
  execution: 'Execution',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
  opened: 'Opened',
  analysis: 'Analysis',
  recommendation: 'Recommendation',
  authorized_action: 'Authorised action',
  archived: 'Archived',
};

const DEAL_STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  on_hold: 'On hold',
  completed: 'Completed',
  archived: 'Archived',
};

const DEAL_INTAKE_STATUS_LABELS: Record<string, string> = {
  draft: 'Not started',
  receiving: 'Receiving files',
  processing: 'Understanding the Deal',
  needs_user_input: 'Needs your answer',
  ready_for_confirmation: 'Ready to bring into Cyrenza',
  confirming: 'Bringing Deal into Cyrenza',
  confirmed: 'Deal context established',
  failed: 'Preparation failed',
  cancelled: 'Cancelled',
};

const EXTRACTION_STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  queued: 'Pending',
  processing: 'Extracting',
  extracting: 'Extracting',
  completed: 'Extracted',
  extracted: 'Extracted',
  partial: 'Partially extracted',
  partially_extracted: 'Partially extracted',
  failed: 'Extraction failed',
  extraction_failed: 'Extraction failed',
};

const TABLE_REVIEW_STATUS_LABELS: Record<string, string> = {
  unreviewed: 'Not reviewed',
  not_reviewed: 'Not reviewed',
  approved: 'Approved',
  corrected: 'Corrected',
  rejected: 'Rejected',
  reviewed: 'Reviewed',
};

const VARIANCE_STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  resolved: 'Resolved',
  dismissed: 'Dismissed',
};

const DILIGENCE_STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  in_review: 'In review',
  resolved: 'Resolved',
  dismissed: 'Dismissed',
  accepted_risk: 'Risk accepted',
};

const RISK_SEVERITY_LABELS: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

const MATERIALITY_LABELS: Record<string, string> = {
  immaterial: 'Immaterial',
  low: 'Low',
  medium: 'Medium',
  material: 'Material',
  high: 'High',
  critical: 'Critical',
};

const DECISION_PACKAGE_STATUS_LABELS: Record<string, string> = {
  draft: 'Preparing decision package',
  prepared: 'Ready for approval',
  submitted: 'Awaiting approval',
  pending: 'Awaiting approval',
  changes_required: 'Changes required',
  approved: 'Approved',
  conditional: 'Approved with conditions',
  declined: 'Declined',
};

const UNDERWRITING_RUN_STATUS_LABELS: Record<string, string> = {
  pending: 'Not run',
  queued: 'Not run',
  running: 'Running',
  processing: 'Running',
  completed: 'Completed',
  succeeded: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
  stale: 'Out of date',
  out_of_date: 'Out of date',
};

const UNDERWRITING_REVIEW_STATUS_LABELS: Record<string, string> = {
  pending: 'Awaiting review',
  unreviewed: 'Awaiting review',
  not_reviewed: 'Awaiting review',
  approved: 'Approved',
  rejected: 'Rejected',
};

const APPROVAL_STATUS_LABELS: Record<string, string> = {
  not_started: 'Not started',
  pending: 'Awaiting approval',
  in_review: 'In review',
  approved: 'Approved',
  conditional: 'Approved with conditions',
  declined: 'Declined',
  rejected: 'Rejected',
  completed: 'Completed',
};

const RECOMMENDATION_LABELS: Record<string, string> = {
  approve: 'Recommend approval',
  approved: 'Recommend approval',
  conditional: 'Recommend conditional approval',
  decline: 'Recommend decline',
  declined: 'Recommend decline',
};

const FINAL_DECISION_LABELS: Record<string, string> = {
  approved: 'Approved',
  conditional: 'Approved with conditions',
  declined: 'Declined',
};

const OUTCOME_STATUS_LABELS: Record<string, string> = {
  on_plan: 'On plan',
  outperforming: 'Outperforming',
  underperforming: 'Underperforming',
  realized: 'Realised',
  realised: 'Realised',
};

const WORKSPACE_ROLE_LABELS: Record<string, string> = {
  owner: 'Owner',
  admin: 'Administrator',
  editor: 'Editor',
  viewer: 'Viewer',
};

const FIELD_LABELS: Record<string, string> = {
  state: 'Approval status',
  status: 'Status',
  approval_status: 'Approval status',
  recommendation: 'Recommendation',
  purchase_price: 'Purchase price',
  target_price: 'Transaction value',
  proposed_purchase_price: 'Proposed purchase price',
  guide_price: 'Guide price',
  payoff_amount: 'Payoff amount',
  requested_proceeds: 'Requested proceeds',
  total_development_cost: 'Total development cost',
  capital_requirement: 'Capital requirement',
  annual_base_rent: 'Annual base rent',
  occupancy_cost: 'Occupancy cost',
  target_sale_price: 'Target sale price',
  expected_sale_price: 'Expected sale price',
  outstanding_exposure: 'Outstanding exposure',
  requested_loan_amount: 'Loan amount',
  loan_amount: 'Loan amount',
  development_cost: 'Development cost',
  sale_value: 'Sale value',
  net_operating_income: 'NOI',
  reported_noi: 'Reported NOI',
  normalized_noi: 'Normalised NOI',
  cap_rate: 'Capitalisation rate',
  irr: 'IRR',
  ltv: 'LTV',
  debt_yield: 'Debt yield',
  dscr: 'DSCR',
  occupancy: 'Occupancy',
  equity_required: 'Equity required',
  proceeds: 'Proceeds',
  rentable_area: 'Rentable area',
  gross_leasable_area: 'Gross leasable area',
  tenant_name: 'Tenant',
  lease_expiration_date: 'Lease expiry',
  expiration_date: 'Expiry date',
  base_rent_annual: 'Annual base rent',
  line_item: 'Line item',
  normalized_category: 'Normalised category',
  normalized_amount: 'Normalised amount',
  period_end: 'Period end',
  confidence: 'Confidence',
  review_status: 'Review status',
};

function mappedLabel(labels: Record<string, string>, value: string | null | undefined, fallback: string) {
  if (!value) return fallback;
  return labels[value] ?? fallback;
}

export const dealTypeLabel = (value?: string | null) => mappedLabel(DEAL_TYPE_LABELS, value, 'Deal type unavailable');
export const assetClassLabel = (value?: string | null) => mappedLabel(ASSET_CLASS_LABELS, value, 'Asset class unavailable');
export const documentKindLabel = (value?: string | null) => mappedLabel(DOCUMENT_KIND_LABELS, value, 'Other evidence');
export const dealStageLabel = (value?: string | null) => mappedLabel(DEAL_STAGE_LABELS, value, 'Stage unavailable');
export const dealStatusLabel = (value?: string | null) => mappedLabel(DEAL_STATUS_LABELS, value, 'Status unavailable');
export const dealIntakeStatusLabel = (value?: string | null) => mappedLabel(DEAL_INTAKE_STATUS_LABELS, value, 'Preparation status unavailable');
export const extractionStatusLabel = (value?: string | null) => mappedLabel(EXTRACTION_STATUS_LABELS, value, 'Extraction status unavailable');
export const tableReviewStatusLabel = (value?: string | null) => mappedLabel(TABLE_REVIEW_STATUS_LABELS, value, 'Review status unavailable');
export const varianceStatusLabel = (value?: string | null) => mappedLabel(VARIANCE_STATUS_LABELS, value, 'Variance status unavailable');
export const diligenceStatusLabel = (value?: string | null) => mappedLabel(DILIGENCE_STATUS_LABELS, value, 'Issue status unavailable');
export const riskSeverityLabel = (value?: string | null) => mappedLabel(RISK_SEVERITY_LABELS, value, 'Severity unavailable');
export const materialityLabel = (value?: string | null) => mappedLabel(MATERIALITY_LABELS, value, 'Materiality unavailable');
export const underwritingRunStatusLabel = (value?: string | null) => mappedLabel(UNDERWRITING_RUN_STATUS_LABELS, value, 'Underwriting status unavailable');
export const underwritingReviewStatusLabel = (value?: string | null) => mappedLabel(UNDERWRITING_REVIEW_STATUS_LABELS, value, 'Review status unavailable');
export const approvalStatusLabel = (value?: string | null) => mappedLabel(APPROVAL_STATUS_LABELS, value, 'Approval status unavailable');
export const recommendationLabel = (value?: string | null) => mappedLabel(RECOMMENDATION_LABELS, value, 'No recommendation recorded');
export const finalDecisionLabel = (value?: string | null) => mappedLabel(FINAL_DECISION_LABELS, value, 'Decision unavailable');
export const decisionPackageStatusLabel = (value?: string | null) => mappedLabel(DECISION_PACKAGE_STATUS_LABELS, value, 'Decision status unavailable');
export const outcomeStatusLabel = (value?: string | null) => mappedLabel(OUTCOME_STATUS_LABELS, value, 'Outcome status unavailable');
export const workspaceRoleLabel = (value?: string | null) => mappedLabel(WORKSPACE_ROLE_LABELS, value, 'Role unavailable');

export function productFieldLabel(value?: string | null, fallback = 'Field') {
  if (!value) return fallback;
  if (FIELD_LABELS[value]) return FIELD_LABELS[value];
  const cleaned = value
    .replace(/[_-]+/g, ' ')
    .replace(/\bnoi\b/gi, 'NOI')
    .replace(/\birr\b/gi, 'IRR')
    .replace(/\bltv\b/gi, 'LTV')
    .replace(/\bdscr\b/gi, 'DSCR')
    .trim();
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : fallback;
}

export function transactionValueLabel(dealType?: string | null) {
  return {
    acquisition: 'Purchase price',
    refinance: 'Loan amount',
    debt_placement: 'Loan amount',
    development: 'Development cost',
    disposition: 'Sale value',
    lease_transaction: 'Lease value',
  }[dealType ?? ''] ?? 'Transaction value';
}

export function formatProductDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat(INTERNATIONAL_ENGLISH, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatProductDateTime(value?: string | null, timeZone?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat(INTERNATIONAL_ENGLISH, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    ...(timeZone ? { timeZone, timeZoneName: 'short' as const } : {}),
  }).format(date);
}

function groupInternationalNumber(value: number, maximumFractionDigits: number) {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value).replace(/,/g, '\u202f');
}

function currencyPrefix(currency: string) {
  return {
    ZAR: 'R',
    USD: 'US$',
    GBP: '£',
    EUR: '€',
    AUD: 'A$',
    CAD: 'C$',
  }[currency.toUpperCase()] ?? currency.toUpperCase();
}

export function formatFinancialValue(
  value: string | number | null | undefined,
  currency = 'ZAR',
  maximumFractionDigits = 0,
) {
  if (value === null || value === undefined || value === '') return '—';
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Not available';
  const sign = amount < 0 ? '−' : '';
  return `${sign}${currencyPrefix(currency)}\u00a0${groupInternationalNumber(Math.abs(amount), maximumFractionDigits)}`;
}

export function formatCompactFinancialValue(
  value: string | number | null | undefined,
  currency = 'ZAR',
) {
  if (value === null || value === undefined || value === '') return '—';
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 'Not available';
  const absolute = Math.abs(amount);
  const sign = amount < 0 ? '−' : '';
  const [divisor, suffix] = absolute >= 1_000_000_000
    ? [1_000_000_000, 'bn']
    : absolute >= 1_000_000
      ? [1_000_000, 'm']
      : absolute >= 1_000
        ? [1_000, 'k']
        : [1, ''];
  return `${sign}${currencyPrefix(currency)}${groupInternationalNumber(absolute / divisor, 1)}${suffix}`;
}

export function formatProductNumber(value: string | number | null | undefined, maximumFractionDigits = 2) {
  if (value === null || value === undefined || value === '') return '—';
  const number = Number(value);
  if (!Number.isFinite(number)) return 'Not available';
  const sign = number < 0 ? '−' : '';
  return `${sign}${groupInternationalNumber(Math.abs(number), maximumFractionDigits)}`;
}

export function formatPercentage(value: string | number | null | undefined, decimalInput = true) {
  if (value === null || value === undefined || value === '') return '—';
  const number = Number(value);
  if (!Number.isFinite(number)) return 'Not available';
  const percentage = decimalInput ? number * 100 : number;
  return `${formatProductNumber(percentage, 2)}%`;
}

export function dealPreparationActivity(activity?: string | null) {
  if (!activity) return 'Understanding the Deal';
  const normalized = activity.toLowerCase();
  if (normalized.includes('receiv') || normalized.includes('upload')) return 'Receiving files';
  if (normalized.includes('classif')) return 'Reading documents';
  if (normalized.includes('duplicate')) return 'Checking for duplicates';
  if (normalized.includes('extract')) return 'Understanding the Deal';
  if (normalized.includes('proposal')) return 'Preparing the Deal context';
  if (normalized.includes('confirm') || normalized.includes('creat')) return 'Bringing the Deal into Cyrenza';
  if (normalized.includes('import')) return 'Importing files';
  return 'Understanding the Deal';
}
