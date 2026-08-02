import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, patch, post } = vi.hoisted(() => ({
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ get, patch, post }));

import { creApi } from '@/lib/api/cre';

describe('CRE frontend API contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads the Deals list for one workspace', () => {
    creApi.listDeals('workspace-1', {
      stage: 'due_diligence',
      status: 'active',
    });

    expect(get).toHaveBeenCalledWith('/deals', {
      workspace_id: 'workspace-1',
      limit: 200,
      stage: 'due_diligence',
      status: 'active',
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

  it('loads the complete Deal detail surface', () => {
    creApi.getDeal('deal-1');
    creApi.listDocuments('deal-1');
    creApi.listTable('deal-1', 'rent-roll');
    creApi.listVariances('deal-1', 'open');
    creApi.listDiligenceIssues('deal-1', { severity: 'high' });
    creApi.listUnderwritingRuns('deal-1');
    creApi.listDecisionPackages('deal-1');

    expect(get.mock.calls).toEqual([
      ['/deals/deal-1'],
      ['/deals/deal-1/documents'],
      ['/deals/deal-1/tables/rent-roll'],
      ['/deals/deal-1/variances', { status: 'open' }],
      ['/deals/deal-1/diligence/issues', { severity: 'high' }],
      ['/deals/deal-1/underwriting/runs'],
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
      '/deals/deal-1/underwriting/runs',
      { cap_rate: '0.08', annual_rate: '0.09' },
    ]);
    expect(get).toHaveBeenCalledWith(
      '/deals/deal-1/underwriting/runs/run-1',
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

  it('loads and records Firm Intelligence through the CRE contract', () => {
    creApi.listFirmIntelligence({
      workspace_id: 'workspace-1',
      record_type: 'decision',
      limit: 200,
    });
    creApi.getFirmIntelligenceRecord('record-1');
    creApi.recordDealOutcome('deal-1', {
      summary: 'The asset is operating in line with the approved case.',
      actual_metrics: { noi: 12_500_000 },
      status: 'on_plan',
    });

    expect(get).toHaveBeenCalledWith('/firm-intelligence/records', {
      workspace_id: 'workspace-1',
      record_type: 'decision',
      limit: 200,
    });
    expect(get).toHaveBeenCalledWith(
      '/firm-intelligence/records/record-1',
    );
    expect(post).toHaveBeenCalledWith('/deals/deal-1/outcomes', {
      summary: 'The asset is operating in line with the approved case.',
      actual_metrics: { noi: 12_500_000 },
      status: 'on_plan',
    });
  });
});
