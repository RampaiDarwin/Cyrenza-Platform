import { beforeEach, describe, expect, it, vi } from 'vitest';

const { del, download, get, patch, post } = vi.hoisted(() => ({
  del: vi.fn(),
  download: vi.fn(),
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ del, download, get, patch, post }));

import { creApi, serializeFirmIntelligenceParams } from '@/lib/api/cre';
import { connectionsApi } from '@/lib/api/connections';
import { dealIntakeApi } from '@/lib/api/dealIntake';

describe('CRE frontend API contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads the enriched, server-paginated Deals list for one workspace', () => {
    creApi.listDeals('workspace-1', {
      stage: 'due_diligence',
      status: 'active',
      q: 'Atlantic Quarter',
      attention_only: true,
      sort: 'critical_date',
      order: 'asc',
      offset: 50,
      limit: 50,
    });

    expect(get).toHaveBeenCalledWith('/deals', {
      workspace_id: 'workspace-1',
      limit: 50,
      stage: 'due_diligence',
      status: 'active',
      q: 'Atlantic Quarter',
      attention_only: true,
      sort: 'critical_date',
      order: 'asc',
      offset: 50,
    });
  });

  it('creates a manual Property and Deal through one authoritative request', () => {
    const body = {
      workspace_id: 'workspace-1',
      name: 'Atlantic Quarter Acquisition',
      deal_type: 'acquisition' as const,
      currency: 'ZAR',
      property: {
        name: 'Atlantic Quarter',
        asset_class: 'mixed_use' as const,
        city: 'Cape Town',
        country_code: 'ZA',
      },
    };

    creApi.createDeal(body);

    expect(post).toHaveBeenCalledWith('/deals', body);
  });

  it('uses the durable assistant intake lifecycle for assistant-led creation', () => {
    dealIntakeApi.list('workspace-1', 'processing');
    dealIntakeApi.create({
      workspace_id: 'workspace-1',
      conversation_id: 'conversation-1',
      idempotency_key: 'intake-request-001',
      evidence_mode: 'local',
    });
    dealIntakeApi.attachFile('intake-1', {
      vault_file_id: 'file-1',
      source_provider: 'local',
      source_path: 'Seller Data Room/01 Financial/Rent Roll.xlsx',
    });
    dealIntakeApi.updateFile('intake-1', 'intake-file-1', {
      document_kind: 'rent_roll',
      requires_confirmation: false,
    });
    dealIntakeApi.prepare('intake-1', {
      name: 'Atlantic Quarter Acquisition',
      deal_type: 'acquisition',
      property: { name: 'Atlantic Quarter', asset_class: 'retail' },
    });
    const action = {
      proposal_version: 3,
      conversation_id: 'conversation-1',
      user_action_request_id: 'action-1',
    };
    dealIntakeApi.confirm('intake-1', action);
    dealIntakeApi.cancel('intake-2', action);

    expect(post.mock.calls).toEqual([
      ['/deal-intakes', {
        workspace_id: 'workspace-1',
        idempotency_key: 'intake-request-001',
        conversation_id: 'conversation-1',
        evidence_mode: 'local',
      }],
      ['/deal-intakes/intake-1/files', {
        vault_file_id: 'file-1',
        source_provider: 'local',
        source_path: 'Seller Data Room/01 Financial/Rent Roll.xlsx',
      }],
      ['/deal-intakes/intake-1/prepare', {
        proposal: {
          name: 'Atlantic Quarter Acquisition',
          deal_type: 'acquisition',
          property: { name: 'Atlantic Quarter', asset_class: 'retail' },
        },
      }],
      ['/deal-intakes/intake-1/confirm', action],
      ['/deal-intakes/intake-2/cancel', action],
    ]);
    expect(get).toHaveBeenCalledWith('/deal-intakes', {
      workspace_id: 'workspace-1',
      status: 'processing',
      limit: 50,
    });
    expect(patch).toHaveBeenCalledWith(
      '/deal-intakes/intake-1/files/intake-file-1',
      { document_kind: 'rent_roll', requires_confirmation: false },
    );
  });

  it('browses and imports explicitly selected connected Deal evidence', () => {
    connectionsApi.browse('connection-1', {
      parent_id: 'seller-data-room',
      query: 'rent roll',
      limit: 50,
    });
    dealIntakeApi.importConnected('intake-1', {
      connector_id: 'connection-1',
      resource_ids: ['folder-1', 'thread:thread-1'],
      idempotency_key: 'connected-import-001',
    });

    expect(get).toHaveBeenCalledWith('/connectors/connection-1/browse', {
      parent_id: 'seller-data-room',
      query: 'rent roll',
      limit: 50,
    });
    expect(post).toHaveBeenCalledWith(
      '/deal-intakes/intake-1/connected-imports',
      {
        connector_id: 'connection-1',
        resource_ids: ['folder-1', 'thread:thread-1'],
        idempotency_key: 'connected-import-001',
      },
    );
  });

  it('loads the complete Deal detail surface', () => {
    creApi.getDeal('deal-1');
    creApi.listDocuments('deal-1');
    creApi.listTable('deal-1', 'rent-roll', {
      review_status: 'unreviewed',
      q: 'Anchor Tenant',
      offset: 100,
      limit: 100,
    });
    creApi.listVariances('deal-1', 'open');
    creApi.listDiligenceIssues('deal-1', { severity: 'high' });
    creApi.getDealReviewSchema('deal-1');
    creApi.listUnderwritingRuns('deal-1');
    creApi.getUnderwritingInputSchema('deal-1');
    creApi.listDecisionPackages('deal-1');

    expect(get.mock.calls).toEqual([
      ['/deals/deal-1'],
      ['/deals/deal-1/documents'],
      ['/deals/deal-1/tables/rent-roll', {
        review_status: 'unreviewed',
        q: 'Anchor Tenant',
        offset: 100,
        limit: 100,
      }],
      ['/deals/deal-1/variances', { status: 'open' }],
      ['/deals/deal-1/diligence/issues', { severity: 'high' }],
      ['/deals/deal-1/review-schema'],
      ['/deals/deal-1/analysis/runs'],
      ['/deals/deal-1/analysis/input-schema'],
      ['/deals/deal-1/decision-packages'],
    ]);
  });

  it('uses backend-composed Deal context, activity, and Deal Room reads', () => {
    creApi.getDealCommercialContext('deal-1');
    creApi.getDealActivity('deal-1', { object_type: 'professional_work', limit: 25 });
    creApi.getDealRoom('deal-1', {
      evidence_state: 'needs_attention',
      professional_work_id: 'work-1',
      authority: 'current',
      limit: 50,
    });

    expect(get.mock.calls).toEqual([
      ['/deals/deal-1/commercial-context'],
      ['/deals/deal-1/activity', { object_type: 'professional_work', limit: 25 }],
      ['/deals/deal-1/deal-room', {
        evidence_state: 'needs_attention',
        professional_work_id: 'work-1',
        authority: 'current',
        limit: 50,
      }],
    ]);
  });

  it('uses composed Firm Intelligence and schedule-level acceptance contracts', () => {
    creApi.listDealPrecedent({ deal_type: 'acquisition', decision: 'approved' });
    creApi.getDealPrecedent('decision-1');
    creApi.listPerformanceLearning({ asset_class: 'industrial', variance_direction: 'adverse' });
    creApi.getPerformanceLearning('performance-1');
    creApi.getTabularSchedulePosition('deal-1', 'review-1');
    creApi.decideTabularScheduleAcceptance('deal-1', 'review-1', {
      decision: 'accepted',
      note: 'Material exceptions resolved.',
    });

    expect(get).toHaveBeenCalledWith('/firm-intelligence/precedent', {
      deal_type: 'acquisition',
      decision: 'approved',
    });
    expect(get).toHaveBeenCalledWith('/firm-intelligence/precedent/decision-1');
    expect(get).toHaveBeenCalledWith('/firm-intelligence/performance', {
      asset_class: 'industrial',
      variance_direction: 'adverse',
    });
    expect(get).toHaveBeenCalledWith('/firm-intelligence/performance/performance-1');
    expect(get).toHaveBeenCalledWith('/deals/deal-1/tabular-reviews/review-1/position');
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/tabular-reviews/review-1/acceptance',
      { decision: 'accepted', note: 'Material exceptions resolved.' },
    );
  });

  it('sends explicit analyst review actions', () => {
    creApi.createDiligenceIssue('deal-1', {
      professional_work_id: 'work-1',
      category: 'lease',
      severity: 'high',
      title: 'Anchor recovery shortfall',
      description: 'Current-effective lease terms conflict with the rent roll.',
    });
    creApi.reviewTableRow('deal-1', 'leases', 'lease-row-1', 'approved');
    creApi.reviewTableRow(
      'deal-1',
      'rent-roll',
      'rent-row-1',
      'corrected',
      { base_rent_monthly: '455000' },
    );
    creApi.reviewTableRows(
      'deal-1',
      'operating-statement',
      ['line-1', 'line-2'],
      'approved',
    );
    creApi.resolveVariance(
      'deal-1',
      'variance-1',
      'resolved',
      'Executed lease controls.',
    );
    creApi.updateDiligenceIssue('deal-1', 'issue-1', {
      status: 'resolved',
      resolution: 'Reviewed and accepted by the deal team.',
    });
    creApi.syncDiligenceIssues('deal-1');
    creApi.listNativeReviewTable('deal-1', 'unit-mix', { offset: 0, limit: 100 });
    creApi.reviewNativeTableRow('deal-1', 'unit-mix', 'unit-1', 'corrected', { unit_type: 'Two bed' });
    creApi.reviewNativeTableRows('deal-1', 'unit-mix', ['unit-1'], 'approved');

    expect(patch.mock.calls).toEqual([
      [
        '/deals/deal-1/tables/leases/lease-row-1',
        { review_status: 'approved' },
      ],
      [
        '/deals/deal-1/tables/rent-roll/rent-row-1',
        { review_status: 'corrected', base_rent_monthly: '455000' },
      ],
      [
        '/deals/deal-1/variances/variance-1',
        {
          status: 'resolved',
          resolution: 'Executed lease controls.',
        },
      ],
      [
        '/deals/deal-1/diligence/issues/issue-1',
        {
          status: 'resolved',
          resolution: 'Reviewed and accepted by the deal team.',
        },
      ],
      [
        '/deals/deal-1/review-tables/unit-mix/unit-1',
        { review_status: 'corrected', values: { unit_type: 'Two bed' } },
      ],
    ]);
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/diligence/issues/sync',
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/diligence/issues',
      {
        professional_work_id: 'work-1',
        category: 'lease',
        severity: 'high',
        title: 'Anchor recovery shortfall',
        description: 'Current-effective lease terms conflict with the rent roll.',
      },
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/tables/operating-statement/review',
      {
        row_ids: ['line-1', 'line-2'],
        review_status: 'approved',
      },
    );
    expect(get).toHaveBeenCalledWith('/deals/deal-1/review-tables/unit-mix', {
      offset: 0,
      limit: 100,
    });
    expect(post).toHaveBeenCalledWith('/deals/deal-1/review-tables/unit-mix/review', {
      row_ids: ['unit-1'],
      review_status: 'approved',
    });
  });

  it('uses deterministic underwriting and decision endpoints', () => {
    creApi.createUnderwritingRun('deal-1', {
      cap_rate: '0.08',
      annual_rate: '0.09',
    });
    creApi.getUnderwritingRun('deal-1', 'run-1');
    creApi.createDecisionPackage('deal-1', {
      underwriting_run_id: 'run-1',
      recommendation: 'approve',
      executive_summary:
        'The verified operating case supports acquisition at the proposed basis.',
      investment_thesis: ['Durable in-place income.'],
      key_risks: [{
        risk: 'Lease rollover',
        severity: 'moderate',
        mitigant: 'Carry downtime in the downside case.',
      }],
      checkpoints: [{
        name: 'Investment Committee',
        assigned_user_id: 'user-1',
      }],
    });
    creApi.getDecisionPackage('deal-1', 'package-1');
    creApi.decideCheckpoint('deal-1', 'package-1', 'checkpoint-1', {
      decision: 'approved',
      note: 'Approved against the verified downside case.',
    });
    creApi.finalizeDecisionPackage('deal-1', 'package-1', {
      decision: 'approved',
      rationale: 'The verified operating case meets the firm criteria.',
    });

    expect(post.mock.calls[0]).toEqual([
      '/deals/deal-1/analysis/runs',
      { cap_rate: '0.08', annual_rate: '0.09' },
    ]);
    expect(get).toHaveBeenCalledWith(
      '/deals/deal-1/analysis/runs/run-1',
    );
    expect(post.mock.calls[1][0]).toBe(
      '/deals/deal-1/decision-packages',
    );
    expect(get).toHaveBeenCalledWith(
      '/deals/deal-1/decision-packages/package-1',
    );
    expect(patch).toHaveBeenCalledWith(
      '/deals/deal-1/decision-packages/package-1/checkpoints/checkpoint-1',
      {
        decision: 'approved',
        note: 'Approved against the verified downside case.',
      },
    );
    expect(post.mock.calls[2]).toEqual([
      '/deals/deal-1/decision-packages/package-1/finalize',
      {
        decision: 'approved',
        rationale: 'The verified operating case meets the firm criteria.',
      },
    ]);
  });

  it('adopts Deal subjects and first-class professional work without composing UI', () => {
    creApi.getProfessionalWorkContract();
    creApi.listDealProperties('deal-1');
    creApi.addDealProperty('deal-1', {
      property_id: 'property-2',
      role: 'collateral',
    });
    creApi.updateDealProperty('deal-1', 'property-2', {
      is_primary: true,
    });
    creApi.listProfessionalWork('deal-1', {
      status: 'in_progress',
      assignment_type: 'lease_review',
    });
    creApi.createProfessionalWork('deal-1', {
      assignment_type: 'lease_review',
      subject_type: 'property_group',
      title: 'Lease Review — Current Effective Terms',
      purpose: 'Establish the current-effective lease position across the collateral.',
      subjects: [
        { subject_type: 'property', subject_id: 'property-1', role: 'primary' },
        { subject_type: 'property', subject_id: 'property-2', role: 'supporting' },
      ],
    });
    creApi.attachProfessionalWorkComponent('deal-1', 'work-1', {
      component_type: 'tabular_review',
      component_id: 'review-1',
      role: 'primary',
    });
    creApi.updateProfessionalWork('deal-1', 'work-1', {
      expected_version: 1,
      change_summary: 'Lease population confirmed.',
      status: 'in_review',
    });
    creApi.listProfessionalWorkRevisions('deal-1', 'work-1');
    creApi.detachProfessionalWorkComponent('deal-1', 'work-1', 'component-link-1');
    creApi.removeDealProperty('deal-1', 'property-2');

    expect(get).toHaveBeenCalledWith('/professional-work/contract');
    expect(get).toHaveBeenCalledWith('/deals/deal-1/properties');
    expect(get).toHaveBeenCalledWith('/deals/deal-1/professional-work', {
      status: 'in_progress',
      assignment_type: 'lease_review',
    });
    expect(post).toHaveBeenCalledWith('/deals/deal-1/properties', {
      property_id: 'property-2',
      role: 'collateral',
    });
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/professional-work/work-1/components',
      {
        component_type: 'tabular_review',
        component_id: 'review-1',
        role: 'primary',
      },
    );
    expect(patch).toHaveBeenCalledWith('/deals/deal-1/properties/property-2', {
      is_primary: true,
    });
    expect(del).toHaveBeenCalledWith(
      '/deals/deal-1/professional-work/work-1/components/component-link-1',
    );
    expect(del).toHaveBeenCalledWith('/deals/deal-1/properties/property-2');
  });

  it('submits transaction-specific deterministic underwriting assumptions', () => {
    creApi.createUnderwritingRun('refinance-1', {
      cap_rate: '0.08',
      annual_rate: '0.09',
      current_debt_balance: '10000000',
      max_ltv: '0.65',
    });
    creApi.createUnderwritingRun('development-1', {
      land_cost: '10000000',
      hard_costs: '50000000',
      soft_costs: '10000000',
      stabilized_noi: '8000000',
      construction_ltc: '0.65',
    });

    expect(post).toHaveBeenNthCalledWith(
      1,
      '/deals/refinance-1/analysis/runs',
      {
        cap_rate: '0.08',
        annual_rate: '0.09',
        current_debt_balance: '10000000',
        max_ltv: '0.65',
      },
    );
    expect(post).toHaveBeenNthCalledWith(
      2,
      '/deals/development-1/analysis/runs',
      {
        land_cost: '10000000',
        hard_costs: '50000000',
        soft_costs: '10000000',
        stabilized_noi: '8000000',
        construction_ltc: '0.65',
      },
    );
  });

  it('loads cross-workspace Firm Intelligence through server-side CRE filters', () => {
    creApi.getFirmIntelligenceDimensions();
    creApi.listFirmIntelligence({
      family: 'precedents',
      record_types: ['decision', 'risk'],
      asset_class: 'retail',
      deal_type: 'acquisition',
      decision: 'approved',
      region: 'Western Cape',
      q: 'anchor concentration',
      offset: 50,
      limit: 50,
    });
    creApi.getFirmIntelligenceRecord('record-1');
    creApi.recordDealOutcome('deal-1', {
      summary: 'The asset is operating in line with the approved case.',
      actual_metrics: { noi: 12_500_000 },
      status: 'on_plan',
    });
    creApi.getDealOutcomeInputSchema('deal-1');
    creApi.listUnderwritingPrecedents({ asset_class: 'retail' });
    creApi.getUnderwritingPrecedent('precedent-1');
    creApi.listOutcomeComparisons({ deal_type: 'acquisition' });
    creApi.listComparablePrecedents('deal-1', { limit: 5 });

    expect(get).toHaveBeenCalledWith(
      '/firm-intelligence/dimensions',
    );
    expect(get).toHaveBeenCalledWith(
      '/firm-intelligence/records',
      {
        family: 'precedents',
        record_types: ['decision', 'risk'],
        asset_class: 'retail',
        deal_type: 'acquisition',
        decision: 'approved',
        region: 'Western Cape',
        q: 'anchor concentration',
        offset: 50,
        limit: 50,
      },
      { paramsSerializer: { serialize: serializeFirmIntelligenceParams } },
    );
    expect(get).toHaveBeenCalledWith(
      '/firm-intelligence/records/record-1',
    );
    expect(get).toHaveBeenCalledWith('/deals/deal-1/outcomes/input-schema');
    expect(get).toHaveBeenCalledWith('/firm-intelligence/underwriting-precedents', { asset_class: 'retail' });
    expect(get).toHaveBeenCalledWith('/firm-intelligence/underwriting-precedents/precedent-1');
    expect(get).toHaveBeenCalledWith('/firm-intelligence/outcome-comparisons', { deal_type: 'acquisition' });
    expect(get).toHaveBeenCalledWith('/deals/deal-1/comparable-precedents', { limit: 5 });
    expect(post).toHaveBeenCalledWith('/deals/deal-1/outcomes', {
      summary: 'The asset is operating in line with the approved case.',
      actual_metrics: { noi: 12_500_000 },
      status: 'on_plan',
    });
  });

  it('keeps precedent-derived standard candidates behind review and draft promotion', () => {
    creApi.listStandardCandidates({
      workspace_id: 'workspace-1',
      status: 'proposed',
      source_type: 'deal_precedent',
    });
    creApi.createStandardCandidate({
      workspace_id: 'workspace-1',
      source_type: 'deal_precedent',
      source_object_id: 'precedent-1',
      title: 'Candidate retail exit-cap discipline',
      rationale: 'Repeated committee challenge requires deliberate review.',
      proposed_scope: { deal_types: ['acquisition'], asset_classes: ['retail'] },
      proposed_rule: {
        rule_code: 'RETAIL_EXIT_CAP',
        title: 'Retail exit-cap requirement',
        description: 'Require the approved retail exit-cap convention.',
        category: 'underwriting',
        rule_type: 'threshold',
        severity: 'blocking',
        definition: { metric: 'exit_cap_rate', operator: 'gte', value: 0.09 },
        failure_message: 'Exit cap does not meet the approved convention.',
      },
    });
    creApi.getStandardCandidate('candidate-1');
    creApi.reviewStandardCandidate('candidate-1', {
      decision: 'approved',
      note: 'Approved for drafting; not yet an effective Firm Standard.',
    });
    creApi.promoteStandardCandidate('candidate-1', {
      policy_set_id: 'policy-set-1',
      change_summary: 'Add reviewed exit-cap candidate to a new draft version.',
    });

    expect(get).toHaveBeenCalledWith('/firm-intelligence/standard-candidates', {
      workspace_id: 'workspace-1',
      status: 'proposed',
      source_type: 'deal_precedent',
    });
    expect(get).toHaveBeenCalledWith('/firm-intelligence/standard-candidates/candidate-1');
    expect(post).toHaveBeenCalledWith(
      '/firm-intelligence/standard-candidates/candidate-1/decision',
      {
        decision: 'approved',
        note: 'Approved for drafting; not yet an effective Firm Standard.',
      },
    );
    expect(post).toHaveBeenCalledWith(
      '/firm-intelligence/standard-candidates/candidate-1/promote',
      {
        policy_set_id: 'policy-set-1',
        change_summary: 'Add reviewed exit-cap candidate to a new draft version.',
      },
    );
  });

  it('serializes Firm Intelligence record types as repeated query parameters', () => {
    const query = serializeFirmIntelligenceParams({
      family: 'precedents',
      record_types: ['decision', 'risk'],
      q: 'Cape Town',
      record_type: undefined,
    });

    expect(query).toBe('family=precedents&record_types=decision&record_types=risk&q=Cape+Town');
    expect(query).not.toContain('record_types%5B%5D');
    expect(query).not.toContain('decision%2Crisk');
  });

  it('adopts the complete saved Tabular Review contract without UI state', () => {
    creApi.listTabularReviews('deal-1');
    creApi.createTabularReview('deal-1', {
      workspace_id: 'workspace-1',
      title: 'Lease Review – Acquisition Diligence',
      row_subject_type: 'document_group',
      source_strategy: 'row_grouped',
    });
    creApi.getTabularGrid('deal-1', 'review-1', {
      offset: 100,
      limit: 100,
      search: 'Anchor Tenant',
    });
    creApi.addTabularColumn('deal-1', 'review-1', {
      key: 'break_notice',
      label: 'Break notice',
      mode: 'extraction',
      data_type: 'duration',
      instruction: 'Extract the current-effective break notice period.',
      dependency_column_ids: [],
      calculation: {},
      conditions: [],
      format_config: {},
      is_required: false,
    });
    creApi.addTabularRow('deal-1', 'review-1', {
      record_key: 'anchor-tenant',
      label: 'Anchor Tenant',
      subject_type: 'document_group',
      source_document_ids: ['base-lease', 'amendment-1'],
    });
    creApi.startTabularRun('deal-1', 'review-1', {
      idempotency_key: 'tabular-run-0001',
      column_ids: ['column-1'],
      row_ids: ['row-1'],
    });
    creApi.reviewTabularCells('deal-1', 'review-1', {
      action: 'verify',
      cell_ids: ['cell-1'],
    });
    creApi.promoteTabularValue('deal-1', 'review-1', {
      cell_id: 'cell-1',
      canonical_key: 'lease.break_notice_period',
      scope_type: 'lease',
      scope_id: 'anchor-lease',
      data_type: 'duration',
    });
    creApi.exportTabularReview('deal-1', 'review-1');
    creApi.archiveTabularReview('deal-1', 'review-1');

    expect(get).toHaveBeenCalledWith('/deals/deal-1/tabular-reviews', {
      include_archived: false,
    });
    expect(get).toHaveBeenCalledWith(
      '/deals/deal-1/tabular-reviews/review-1/grid',
      { offset: 100, limit: 100, search: 'Anchor Tenant' },
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/tabular-reviews/review-1/runs',
      {
        idempotency_key: 'tabular-run-0001',
        column_ids: ['column-1'],
        row_ids: ['row-1'],
      },
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/tabular-reviews/review-1/promote',
      {
        cell_id: 'cell-1',
        canonical_key: 'lease.break_notice_period',
        scope_type: 'lease',
        scope_id: 'anchor-lease',
        data_type: 'duration',
      },
    );
    expect(download).toHaveBeenCalledWith(
      '/deals/deal-1/tabular-reviews/review-1/export',
    );
    expect(del).toHaveBeenCalledWith('/deals/deal-1/tabular-reviews/review-1');
    expect(creApi.getTabularRunEventsUrl('deal 1', 'review/1', 'run?1', 17)).toBe(
      '/api/backend/v1/deals/deal%201/tabular-reviews/review%2F1/runs/run%3F1/events?after=17',
    );
  });
});
