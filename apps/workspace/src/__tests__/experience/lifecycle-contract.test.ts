import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi, productionApi } = vi.hoisted(() => ({
  creApi: {
    createProfessionalWork: vi.fn(),
    createTabularReview: vi.fn(),
    addTabularColumn: vi.fn(),
    addTabularRow: vi.fn(),
    startTabularRun: vi.fn(),
    createUnderwritingRun: vi.fn(),
    reviewUnderwritingRun: vi.fn(),
    createDecisionPackage: vi.fn(),
    decideCheckpoint: vi.fn(),
    finalizeDecisionPackage: vi.fn(),
    recordDealOutcome: vi.fn(),
  },
  productionApi: {
    createDeliverable: vi.fn(),
    createVersion: vi.fn(),
    startEvaluation: vi.fn(),
    completeEvaluation: vi.fn(),
    startReview: vi.fn(),
    actOnReview: vi.fn(),
    decideAcceptance: vi.fn(),
  },
}));

vi.mock('@/lib/api/cre', () => ({ creApi }));
vi.mock('@/lib/api/production', () => ({ productionApi }));

import {
  canonicalCreJourney,
  journeyIds,
} from '@/__tests__/fixtures/canonical-cre-journey';
import { createExperienceCommands } from '@/lib/experience';

describe('canonical CRE application command journey', () => {
  beforeEach(() => vi.clearAllMocks());

  it('preserves typed professional state from scoped work through accepted output and human Decision', async () => {
    creApi.createProfessionalWork
      .mockResolvedValueOnce({
        professional_work: {
          professional_work_id: journeyIds.professionalWorkId,
        },
      })
      .mockResolvedValueOnce({
        professional_work: {
          professional_work_id: journeyIds.analysisWorkId,
        },
      });
    creApi.createTabularReview.mockResolvedValue({ id: journeyIds.reviewId });
    creApi.addTabularColumn.mockResolvedValue({ id: journeyIds.columnId });
    creApi.addTabularRow.mockResolvedValue({ id: journeyIds.rowId });
    creApi.startTabularRun.mockResolvedValue({ id: journeyIds.runId });
    productionApi.createDeliverable.mockResolvedValue({
      deliverable_id: journeyIds.deliverableId,
    });
    productionApi.createVersion.mockResolvedValue({
      deliverable_version_id: journeyIds.versionId,
    });
    productionApi.startEvaluation.mockResolvedValue({
      evaluation_id: journeyIds.evaluationId,
    });
    productionApi.completeEvaluation.mockResolvedValue({
      evaluation_id: journeyIds.evaluationId,
      status: 'passed',
    });
    productionApi.startReview.mockResolvedValue({
      review_session_id: journeyIds.reviewSessionId,
    });
    productionApi.actOnReview.mockResolvedValue({
      review_session_id: journeyIds.reviewSessionId,
      status: 'completed',
    });
    productionApi.decideAcceptance.mockResolvedValue({
      acceptance_id: 'acceptance-1',
      decision: 'accepted',
    });
    creApi.createUnderwritingRun.mockResolvedValue({
      run: {
        run_id: journeyIds.analysisRunId,
        review_status: 'pending',
      },
    });
    creApi.reviewUnderwritingRun.mockResolvedValue({
      run: {
        run_id: journeyIds.analysisRunId,
        review_status: 'approved',
      },
    });
    creApi.createDecisionPackage.mockResolvedValue({
      package: { package_id: journeyIds.packageId },
      checkpoints: [{ checkpoint_id: journeyIds.checkpointId }],
    });
    creApi.decideCheckpoint.mockResolvedValue({
      checkpoint: { checkpoint_id: journeyIds.checkpointId, status: 'approved' },
    });
    creApi.finalizeDecisionPackage.mockResolvedValue({
      decision: { decision_id: 'decision-1', decision: 'approved' },
    });
    creApi.recordDealOutcome.mockResolvedValue({
      record: { record_id: 'outcome-1' },
    });

    const queryClient = new QueryClient();
    vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue(undefined);
    const commands = createExperienceCommands({
      queryClient,
      workspaceId: journeyIds.workspaceId,
    });

    const work = await commands.professionalWork.create(
      journeyIds.dealId,
      canonicalCreJourney.professionalWork,
    );
    expect(work.professional_work.professional_work_id).toBe(
      journeyIds.professionalWorkId,
    );
    const review = await commands.tabular.createReview(
      journeyIds.dealId,
      canonicalCreJourney.tabularReview,
    );
    const column = await commands.tabular.addColumn(
      journeyIds.dealId,
      review.id,
      canonicalCreJourney.tabularColumn,
    );
    const row = await commands.tabular.addRow(
      journeyIds.dealId,
      review.id,
      canonicalCreJourney.tabularRow,
    );
    const run = await commands.tabular.startRun(
      journeyIds.dealId,
      review.id,
      {
        ...canonicalCreJourney.tabularRun,
        column_ids: [column.id],
        row_ids: [row.id],
      },
    );
    expect(run.id).toBe(journeyIds.runId);

    const deliverable = await commands.production.createDeliverable(
      journeyIds.dealId,
      canonicalCreJourney.deliverable,
    );
    const version = await commands.production.createVersion(
      journeyIds.dealId,
      deliverable.deliverable_id,
      canonicalCreJourney.deliverableVersion,
    );
    const evaluation = await commands.production.startEvaluation(
      journeyIds.dealId,
      deliverable.deliverable_id,
      version.deliverable_version_id,
      canonicalCreJourney.evaluationStart,
    );
    await commands.production.completeEvaluation(
      journeyIds.dealId,
      deliverable.deliverable_id,
      version.deliverable_version_id,
      evaluation.evaluation_id,
      canonicalCreJourney.evaluationComplete,
    );
    const reviewSession = await commands.production.startReview(
      journeyIds.dealId,
      deliverable.deliverable_id,
      version.deliverable_version_id,
      canonicalCreJourney.reviewStart,
    );
    await commands.production.actOnReview(
      journeyIds.dealId,
      deliverable.deliverable_id,
      version.deliverable_version_id,
      reviewSession.review_session_id,
      canonicalCreJourney.reviewComplete,
    );
    await commands.production.decideAcceptance(
      journeyIds.dealId,
      deliverable.deliverable_id,
      version.deliverable_version_id,
      canonicalCreJourney.acceptance,
    );

    const analysisWork = await commands.professionalWork.create(
      journeyIds.dealId,
      canonicalCreJourney.analysisWork,
    );
    expect(analysisWork.professional_work.professional_work_id).toBe(
      journeyIds.analysisWorkId,
    );
    const analysis = await commands.analysis.createRun(
      journeyIds.dealId,
      canonicalCreJourney.analysisRun,
    );
    await commands.analysis.reviewRun(
      journeyIds.dealId,
      analysis.run.run_id,
      canonicalCreJourney.analysisReview,
    );

    const decisionPackage = await commands.decision.createPackage(
      journeyIds.dealId,
      canonicalCreJourney.decisionPackage,
    );
    await commands.decision.decideCheckpoint(
      journeyIds.dealId,
      decisionPackage.package.package_id,
      decisionPackage.checkpoints[0].checkpoint_id,
      canonicalCreJourney.checkpointDecision,
    );
    await commands.decision.finalize(
      journeyIds.dealId,
      decisionPackage.package.package_id,
      canonicalCreJourney.finalDecision,
    );
    await commands.decision.recordOutcome(
      journeyIds.dealId,
      canonicalCreJourney.outcome,
    );

    expect(productionApi.decideAcceptance).toHaveBeenCalledWith(
      journeyIds.dealId,
      journeyIds.deliverableId,
      journeyIds.versionId,
      canonicalCreJourney.acceptance,
    );
    expect(creApi.createDecisionPackage).toHaveBeenCalledWith(
      journeyIds.dealId,
      expect.objectContaining({
        underwriting_run_id: journeyIds.analysisRunId,
        decision_gate_type: 'final',
        supporting_deliverable_ids: [journeyIds.deliverableId],
      }),
    );
    expect(creApi.decideCheckpoint).toHaveBeenCalledWith(
      journeyIds.dealId,
      journeyIds.packageId,
      journeyIds.checkpointId,
      canonicalCreJourney.checkpointDecision,
    );
    expect(creApi.recordDealOutcome).toHaveBeenCalledWith(
      journeyIds.dealId,
      canonicalCreJourney.outcome,
    );
  });
});
