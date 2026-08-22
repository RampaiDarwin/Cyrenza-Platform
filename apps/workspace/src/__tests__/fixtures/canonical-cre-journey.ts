import type { ApiSchema } from '@/lib/api/contract';

export const journeyIds = {
  workspaceId: 'workspace-cre-1',
  dealId: 'deal-atlantic-quarter',
  userId: 'user-analyst',
  approverId: 'user-investment-authority',
  professionalWorkId: 'work-lease-review',
  analysisWorkId: 'work-acquisition-underwriting',
  analysisRunId: 'analysis-run-acquisition-base',
  reviewId: 'tabular-current-effective-terms',
  columnId: 'column-expiry-date',
  rowId: 'row-anchor-tenant',
  sourceDocumentId: 'document-anchor-lease',
  runId: 'run-current-effective-terms',
  deliverableId: 'deliverable-lease-review',
  versionId: 'deliverable-version-1',
  evaluationId: 'evaluation-source-integrity',
  reviewSessionId: 'review-session-vp',
  packageId: 'decision-package-preliminary',
  checkpointId: 'checkpoint-investment-authority',
} as const;

export const canonicalCreJourney = {
  professionalWork: {
    assignment_type: 'lease_review',
    subject_type: 'deal',
    title: 'Lease Review — Current Effective Terms',
    purpose: 'Establish controlling lease terms for acquisition diligence.',
    expected_outputs: ['Verified current-effective lease schedule'],
    owner_user_id: journeyIds.userId,
  } satisfies ApiSchema<'ProfessionalWorkCreate'>,
  analysisWork: {
    assignment_type: 'acquisition_underwriting',
    subject_type: 'deal',
    title: 'Acquisition Underwriting',
    purpose: 'Produce the reviewed investment case for final authority.',
    expected_outputs: ['Reviewed acquisition model'],
    owner_user_id: journeyIds.userId,
  } satisfies ApiSchema<'ProfessionalWorkCreate'>,
  tabularReview: {
    workspace_id: journeyIds.workspaceId,
    title: 'Current Effective Lease Terms',
    purpose: 'Reconcile each base lease and amendment chain.',
    row_subject_type: 'lease',
    source_strategy: 'row_grouped',
    professional_work_id: journeyIds.professionalWorkId,
  } satisfies ApiSchema<'TabularReviewCreate'>,
  tabularColumn: {
    key: 'current_expiry_date',
    label: 'Current Expiry Date',
    instruction: 'Extract the controlling expiry date after all amendments.',
    data_type: 'date',
    mode: 'extraction',
    is_required: true,
  } satisfies ApiSchema<'TabularColumnCreate'>,
  tabularRow: {
    record_key: 'anchor-tenant',
    label: 'Anchor Tenant',
    subject_type: 'lease',
    subject_id: 'lease-anchor-tenant',
    source_document_ids: [journeyIds.sourceDocumentId],
  } satisfies ApiSchema<'TabularRowCreate'>,
  tabularRun: {
    idempotency_key: 'lease-review-current-effective-v1',
    column_ids: [journeyIds.columnId],
    row_ids: [journeyIds.rowId],
  } satisfies ApiSchema<'TabularRunCreate'>,
  deliverable: {
    professional_work_id: journeyIds.professionalWorkId,
    deliverable_type: 'lease_review',
    title: 'Verified Current-Effective Lease Review',
    scope: { tenant_population: 'all_in_place_tenants' },
    responsibility_boundary: {
      source_cutoff: '2026-08-22',
      final_investment_authority: 'customer',
    },
    acceptance_requirements: [
      'source_integrity',
      'cre_structure',
      'deliverable_consistency',
    ],
    responsible_user_id: journeyIds.userId,
  } satisfies ApiSchema<'DeliverableCreate'>,
  deliverableVersion: {
    output_context: {
      tabular_review_id: journeyIds.reviewId,
      tabular_run_id: journeyIds.runId,
    },
    change_summary: 'Initial verified lease-review output.',
    produced_by: 'hybrid',
  } satisfies ApiSchema<'DeliverableVersionCreate'>,
  evaluationStart: {
    evaluation_type: 'source_integrity',
    evaluator_type: 'deterministic',
    evaluator_id: 'lease-chain-completeness',
  } satisfies ApiSchema<'EvaluationCreate'>,
  evaluationComplete: {
    status: 'passed',
    summary: 'Every reviewed current-effective term retains controlling evidence.',
    metrics: { supported_cells: 1, unsupported_cells: 0 },
  } satisfies ApiSchema<'EvaluationComplete'>,
  reviewStart: {
    reviewer_role: 'Vice President, Acquisitions',
    reviewer_party: 'customer',
    review_layer: 'senior',
  } satisfies ApiSchema<'ReviewSessionCreate'>,
  reviewComplete: {
    action: 'complete',
    result: 'passed',
    review_note: 'Current-effective terms agree to the lease chain.',
  } satisfies ApiSchema<'ReviewSessionAction'>,
  acceptance: {
    decision: 'accepted',
    note: 'Accepted for use in preliminary investment review.',
    accepted_by_role: 'Vice President, Acquisitions',
  } satisfies ApiSchema<'AcceptanceCreate'>,
  analysisRun: {
    professional_work_id: journeyIds.analysisWorkId,
    purchase_price: 480_000_000,
    annual_rate: 0.105,
    max_ltv: 0.6,
    min_dscr: 1.3,
    hold_years: 5,
    exit_cap_rate: 0.0925,
  } satisfies ApiSchema<'UnderwritingRunRequest'>,
  analysisReview: {
    review_status: 'approved',
    note: 'Sources, assumptions and scenarios are approved for final authority.',
  } satisfies ApiSchema<'UnderwritingReviewRequest'>,
  decisionPackage: {
    underwriting_run_id: journeyIds.analysisRunId,
    decision_gate_type: 'final',
    supporting_deliverable_ids: [journeyIds.deliverableId],
    recommendation: 'approve',
    executive_summary: (
      'Approve the acquisition using the reviewed underwriting and the '
      + 'accepted current-effective lease review.'
    ),
    checkpoints: [{
      name: 'Delegated Investment Authority',
      assigned_user_id: journeyIds.approverId,
    }],
  } satisfies ApiSchema<'DecisionPackageCreate'>,
  checkpointDecision: {
    decision: 'approved',
    note: 'The final investment case is approved.',
  } satisfies ApiSchema<'CheckpointDecision'>,
  finalDecision: {
    decision: 'approved',
    rationale: 'The accepted lease review supports preliminary approval.',
  } satisfies ApiSchema<'FinalDecision'>,
  outcome: {
    summary: 'Year-one property performance exceeded approved underwriting.',
    actual_metrics: {
      net_operating_income: 43_200_000,
      occupancy: 0.91,
    },
    status: 'outperforming',
    source_links: {
      decision_package_id: journeyIds.packageId,
      asset_management_report_id: 'report-year-one',
    },
    tags: ['year_one'],
  } satisfies ApiSchema<'DealOutcomeCreate'>,
} as const;
