import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, patch, post } = vi.hoisted(() => ({
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ get, patch, post }));

import { creApi } from '@/lib/api/cre';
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

  it('creates a property and Deal through one authoritative intake', () => {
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

  it('uses the durable pre-Deal intake lifecycle for package creation', () => {
    dealIntakeApi.list('workspace-1', 'processing');
    dealIntakeApi.create({
      workspace_id: 'workspace-1',
      idempotency_key: 'intake-request-001',
      source_type: 'local',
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
    dealIntakeApi.confirm('intake-1');

    expect(post.mock.calls).toEqual([
      ['/deal-intakes', {
        workspace_id: 'workspace-1',
        idempotency_key: 'intake-request-001',
        source_type: 'local',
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
      ['/deal-intakes/intake-1/confirm'],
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

  it('sends explicit analyst review actions', () => {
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
    creApi.listFirmIntelligence({
      record_type: 'decision',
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

    expect(get).toHaveBeenCalledWith('/firm-intelligence/records', {
      record_type: 'decision',
      asset_class: 'retail',
      deal_type: 'acquisition',
      decision: 'approved',
      region: 'Western Cape',
      q: 'anchor concentration',
      offset: 50,
      limit: 50,
    });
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
});
