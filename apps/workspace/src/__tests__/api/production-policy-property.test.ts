import { beforeEach, describe, expect, it, vi } from 'vitest';

const { del, get, patch, post } = vi.hoisted(() => ({
  del: vi.fn(),
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ del, get, patch, post }));

import { policyApi } from '@/lib/api/policy';
import { creApi } from '@/lib/api/cre';
import { productionApi } from '@/lib/api/production';
import { propertyPerformanceApi } from '@/lib/api/propertyPerformance';

describe('professional production frontend contracts', () => {
  beforeEach(() => vi.clearAllMocks());

  it('links uploaded evidence to authoritative Deal state', () => {
    creApi.linkDocument('deal-1', { vault_file_id: 'vault-file-1' });

    expect(post).toHaveBeenCalledWith('/deals/deal-1/documents', {
      vault_file_id: 'vault-file-1',
    });
  });

  it('uses the durable deliverable, evaluation, correction, and acceptance spine', () => {
    productionApi.listDeliverables('deal-1');
    productionApi.getVersion('deal-1', 'deliverable-1', 'version-1');
    productionApi.startEvaluation('deal-1', 'deliverable-1', 'version-1', {
      evaluation_type: 'professional_judgment',
      evaluator_type: 'human',
    });
    productionApi.completeEvaluation('deal-1', 'deliverable-1', 'version-1', 'evaluation-1', {
      status: 'passed',
      summary: 'Professional review completed against the controlled source snapshot.',
      metrics: {},
    });
    productionApi.addCorrection('deal-1', 'deliverable-1', 'version-1', {
      target_type: 'deliverable_field',
      target_path: 'lease.anchor.break_date',
      previous_value: { value: null },
      corrected_value: { value: '2030-06-30' },
      reason: 'The controlling amendment introduced the break right.',
    });
    productionApi.decideAcceptance('deal-1', 'deliverable-1', 'version-1', {
      decision: 'accepted',
      note: 'Accepted after source and calculation review.',
      accepted_by_role: 'Investment Director',
    });

    expect(get).toHaveBeenCalledWith('/deals/deal-1/production-deliverables');
    expect(get).toHaveBeenCalledWith('/deals/deal-1/production-deliverables/deliverable-1/versions/version-1');
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/production-deliverables/deliverable-1/versions/version-1/evaluations',
      { evaluation_type: 'professional_judgment', evaluator_type: 'human' },
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/production-deliverables/deliverable-1/versions/version-1/evaluations/evaluation-1/complete',
      expect.objectContaining({ status: 'passed' }),
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/production-deliverables/deliverable-1/versions/version-1/corrections',
      expect.objectContaining({ target_path: 'lease.anchor.break_date' }),
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/production-deliverables/deliverable-1/versions/version-1/acceptance',
      expect.objectContaining({ decision: 'accepted' }),
    );
  });

  it('uses versioned Firm Policy and the durable exception register', () => {
    policyApi.listSets('workspace-1');
    policyApi.listVersions('workspace-1', 'set-1');
    policyApi.getVersion('workspace-1', 'set-1', 'version-1');
    policyApi.createRule('workspace-1', 'set-1', 'version-1', {
      rule_code: 'ACQ-DSCR-001',
      category: 'credit',
      rule_type: 'threshold',
      severity: 'blocking',
      title: 'Minimum base DSCR',
      description: 'Base-case DSCR must meet the firm minimum.',
      definition: { path: 'analysis.metrics.dscr', operator: 'gte', value: 1.3 },
      failure_message: 'Base-case DSCR is below the firm minimum.',
      exception_permitted: true,
      required_approval_role: 'Head of Investments',
      position: 1,
    });
    policyApi.activateVersion('workspace-1', 'set-1', 'version-1', {});
    policyApi.listDealEvaluations('deal-1');
    policyApi.listExceptions('deal-1', 'evaluation-1');
    policyApi.requestException('deal-1', 'evaluation-1', {
      policy_rule_id: 'rule-1',
      rationale: 'The all-equity closing structure makes the debt threshold inapplicable until refinancing.',
    });
    policyApi.decideException('deal-1', 'evaluation-1', 'exception-1', {
      decision: 'approved',
      note: 'Approved only for the all-equity acquisition structure.',
    });

    expect(get).toHaveBeenCalledWith('/workspaces/workspace-1/firm-policy-sets/set-1/versions');
    expect(get).toHaveBeenCalledWith('/deals/deal-1/policy-evaluations/evaluation-1/exceptions');
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/policy-evaluations/evaluation-1/exceptions/exception-1/decision',
      expect.objectContaining({ decision: 'approved' }),
    );
  });

  it('edits, compares, and retires Firm Standard versions deliberately', () => {
    policyApi.updateDraftVersion('workspace-1', 'set-1', 'version-2', {
      change_summary: 'Calibrate the debt-service threshold.',
    });
    policyApi.updateDraftRule('workspace-1', 'set-1', 'version-2', 'rule-1', {
      severity: 'warning',
    });
    policyApi.deleteDraftRule('workspace-1', 'set-1', 'version-2', 'rule-2');
    policyApi.compareVersions('workspace-1', 'set-1', 'version-1', 'version-2');
    policyApi.retireVersion('workspace-1', 'set-1', 'version-1', {
      reason: 'Superseded by version 2.',
    });

    expect(patch).toHaveBeenCalledWith(
      '/workspaces/workspace-1/firm-policy-sets/set-1/versions/version-2',
      { change_summary: 'Calibrate the debt-service threshold.' },
    );
    expect(patch).toHaveBeenCalledWith(
      '/workspaces/workspace-1/firm-policy-sets/set-1/versions/version-2/rules/rule-1',
      { severity: 'warning' },
    );
    expect(del).toHaveBeenCalledWith(
      '/workspaces/workspace-1/firm-policy-sets/set-1/versions/version-2/rules/rule-2',
    );
    expect(get).toHaveBeenCalledWith(
      '/workspaces/workspace-1/firm-policy-sets/set-1/versions/version-1/compare/version-2',
    );
    expect(post).toHaveBeenCalledWith(
      '/workspaces/workspace-1/firm-policy-sets/set-1/versions/version-1/retire',
      { reason: 'Superseded by version 2.' },
    );
  });

  it('keeps actual Property state separate from the originating Deal', () => {
    propertyPerformanceApi.createPeriod('property-1', {
      professional_work_id: 'work-1',
      period_start: '2026-01-01',
      period_end: '2026-03-31',
      period_type: 'quarterly',
      metric_bindings: { 'actual_metrics.noi': 'field-1' },
    });
    propertyPerformanceApi.approvePeriod('property-1', 'period-1');
    propertyPerformanceApi.testCovenants('property-1', 'period-1');
    propertyPerformanceApi.updateMilestone('property-1', 'milestone-1', {
      status: 'completed',
      actual: { completed_on: '2026-03-15' },
      source_links: { deal_document_id: 'document-1' },
    });
    propertyPerformanceApi.runSurveillance('property-1', {
      performance_period_id: 'period-1',
      baseline_deal_id: 'deal-1',
      baseline_underwriting_run_id: 'run-1',
    });
    propertyPerformanceApi.openLifecycleDeal('property-1', 'surveillance-1', {
      deal_type: 'asset_review',
      reason: 'Material NOI variance requires formal re-underwriting.',
    });

    expect(post).toHaveBeenCalledWith('/properties/property-1/performance-periods', expect.objectContaining({ period_type: 'quarterly' }));
    expect(post).toHaveBeenCalledWith('/properties/property-1/performance-periods/period-1/approve');
    expect(post).toHaveBeenCalledWith('/properties/property-1/performance-periods/period-1/covenant-tests');
    expect(patch).toHaveBeenCalledWith('/properties/property-1/business-plan-milestones/milestone-1', expect.objectContaining({ status: 'completed' }));
    expect(post).toHaveBeenCalledWith('/properties/property-1/surveillance-reviews', expect.objectContaining({ baseline_deal_id: 'deal-1' }));
    expect(post).toHaveBeenCalledWith('/properties/property-1/surveillance-reviews/surveillance-1/lifecycle-deal', expect.objectContaining({ deal_type: 'asset_review' }));
  });
});
