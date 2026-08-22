import type { QueryClient } from '@tanstack/react-query';

import { creApi } from '@/lib/api/cre';
import type { ApiSchema } from '@/lib/api/contract';
import { productionApi } from '@/lib/api/production';

import {
  invalidateDealDecisions,
  invalidateDealExperience,
  invalidateDealWork,
  invalidateProductionDeliverable,
  invalidateProductionVersion,
  invalidateTabularReview,
  invalidateTabularRun,
} from './invalidation';

export interface ExperienceCommandContext {
  queryClient: QueryClient;
  workspaceId: string;
}

async function command<T>(
  operation: () => Promise<T>,
  invalidate: () => Promise<unknown>,
): Promise<T> {
  const result = await operation();
  await invalidate();
  return result;
}

/**
 * Typed application commands. These are interaction infrastructure, not UI:
 * the backend remains authoritative and each successful mutation refreshes the
 * exact professional state that can have changed.
 */
export function createExperienceCommands({
  queryClient,
  workspaceId,
}: ExperienceCommandContext) {
  const dealWork = (dealId: string) => () =>
    invalidateDealWork(queryClient, workspaceId, dealId);
  const deal = (dealId: string) => () =>
    invalidateDealExperience(queryClient, workspaceId, dealId);
  const tabular = (dealId: string, reviewId?: string) => () =>
    invalidateTabularReview(
      queryClient,
      workspaceId,
      dealId,
      reviewId,
    );
  const production = (dealId: string, deliverableId?: string) => () =>
    invalidateProductionDeliverable(
      queryClient,
      workspaceId,
      dealId,
      deliverableId,
    );
  const decisions = (dealId: string) => () =>
    invalidateDealDecisions(queryClient, workspaceId, dealId);

  return {
    professionalWork: {
      create: (dealId: string, body: ApiSchema<'ProfessionalWorkCreate'>) =>
        command(
          () => creApi.createProfessionalWork(dealId, body),
          dealWork(dealId),
        ),
      update: (
        dealId: string,
        professionalWorkId: string,
        body: ApiSchema<'ProfessionalWorkPatch'>,
      ) => command(
        () => creApi.updateProfessionalWork(
          dealId,
          professionalWorkId,
          body,
        ),
        dealWork(dealId),
      ),
      attachComponent: (
        dealId: string,
        professionalWorkId: string,
        body: ApiSchema<'ProfessionalWorkComponentAttach'>,
      ) => command(
        () => creApi.attachProfessionalWorkComponent(
          dealId,
          professionalWorkId,
          body,
        ),
        dealWork(dealId),
      ),
      detachComponent: (
        dealId: string,
        professionalWorkId: string,
        componentLinkId: string,
      ) => command(
        () => creApi.detachProfessionalWorkComponent(
          dealId,
          professionalWorkId,
          componentLinkId,
        ),
        dealWork(dealId),
      ),
    },

    tabular: {
      createReview: (dealId: string, body: ApiSchema<'TabularReviewCreate'>) =>
        command(
          () => creApi.createTabularReview(dealId, body),
          tabular(dealId),
        ),
      updateReview: (
        dealId: string,
        reviewId: string,
        body: ApiSchema<'TabularReviewPatch'>,
      ) => command(
        () => creApi.updateTabularReview(dealId, reviewId, body),
        tabular(dealId, reviewId),
      ),
      archiveReview: (dealId: string, reviewId: string) => command(
        () => creApi.archiveTabularReview(dealId, reviewId),
        tabular(dealId, reviewId),
      ),
      addColumn: (
        dealId: string,
        reviewId: string,
        body: ApiSchema<'TabularColumnCreate'>,
      ) => command(
        () => creApi.addTabularColumn(dealId, reviewId, body),
        tabular(dealId, reviewId),
      ),
      updateColumn: (
        dealId: string,
        reviewId: string,
        columnId: string,
        body: ApiSchema<'TabularColumnPatch'>,
      ) => command(
        () => creApi.updateTabularColumn(
          dealId,
          reviewId,
          columnId,
          body,
        ),
        tabular(dealId, reviewId),
      ),
      deleteColumn: (
        dealId: string,
        reviewId: string,
        columnId: string,
      ) => command(
        () => creApi.deleteTabularColumn(dealId, reviewId, columnId),
        tabular(dealId, reviewId),
      ),
      addRow: (
        dealId: string,
        reviewId: string,
        body: ApiSchema<'TabularRowCreate'>,
      ) => command(
        () => creApi.addTabularRow(dealId, reviewId, body),
        tabular(dealId, reviewId),
      ),
      updateRow: (
        dealId: string,
        reviewId: string,
        rowId: string,
        body: ApiSchema<'TabularRowPatch'>,
      ) => command(
        () => creApi.updateTabularRow(dealId, reviewId, rowId, body),
        tabular(dealId, reviewId),
      ),
      deleteRow: (dealId: string, reviewId: string, rowId: string) =>
        command(
          () => creApi.deleteTabularRow(dealId, reviewId, rowId),
          tabular(dealId, reviewId),
        ),
      addRowSource: (
        dealId: string,
        reviewId: string,
        rowId: string,
        body: ApiSchema<'TabularRowSourceCreate'>,
      ) => command(
        () => creApi.addTabularRowSource(
          dealId,
          reviewId,
          rowId,
          body,
        ),
        tabular(dealId, reviewId),
      ),
      removeRowSource: (
        dealId: string,
        reviewId: string,
        rowId: string,
        sourceId: string,
      ) => command(
        () => creApi.removeTabularRowSource(
          dealId,
          reviewId,
          rowId,
          sourceId,
        ),
        tabular(dealId, reviewId),
      ),
      updateCell: (
        dealId: string,
        reviewId: string,
        cellId: string,
        body: ApiSchema<'TabularCellPatch'>,
      ) => command(
        () => creApi.updateTabularCell(dealId, reviewId, cellId, body),
        tabular(dealId, reviewId),
      ),
      reviewCells: (
        dealId: string,
        reviewId: string,
        body: ApiSchema<'TabularReviewAction'>,
      ) => command(
        () => creApi.reviewTabularCells(dealId, reviewId, body),
        tabular(dealId, reviewId),
      ),
      createComment: (
        dealId: string,
        reviewId: string,
        body: ApiSchema<'TabularCommentCreate'>,
      ) => command(
        () => creApi.createTabularComment(dealId, reviewId, body),
        tabular(dealId, reviewId),
      ),
      resolveComment: (
        dealId: string,
        reviewId: string,
        commentId: string,
      ) => command(
        () => creApi.resolveTabularComment(dealId, reviewId, commentId),
        tabular(dealId, reviewId),
      ),
      startRun: (
        dealId: string,
        reviewId: string,
        body: ApiSchema<'TabularRunCreate'>,
      ) => command(
        () => creApi.startTabularRun(dealId, reviewId, body),
        tabular(dealId, reviewId),
      ),
      cancelRun: (dealId: string, reviewId: string, runId: string) =>
        command(
          () => creApi.cancelTabularRun(dealId, reviewId, runId),
          () => invalidateTabularRun(
            queryClient,
            workspaceId,
            dealId,
            reviewId,
            runId,
          ),
        ),
      promoteValue: (
        dealId: string,
        reviewId: string,
        body: ApiSchema<'TabularPromoteRequest'>,
      ) => command(
        () => creApi.promoteTabularValue(dealId, reviewId, body),
        deal(dealId),
      ),
    },

    analysis: {
      createRun: (
        dealId: string,
        body: ApiSchema<'UnderwritingRunRequest'>,
      ) => command(
        () => creApi.createUnderwritingRun(dealId, body),
        dealWork(dealId),
      ),
      reviewRun: (
        dealId: string,
        runId: string,
        body: ApiSchema<'UnderwritingReviewRequest'>,
      ) => command(
        () => creApi.reviewUnderwritingRun(dealId, runId, body),
        dealWork(dealId),
      ),
    },

    production: {
      createDeliverable: (
        dealId: string,
        body: ApiSchema<'DeliverableCreate'>,
      ) => command(
        () => productionApi.createDeliverable(dealId, body),
        production(dealId),
      ),
      createVersion: (
        dealId: string,
        deliverableId: string,
        body: ApiSchema<'DeliverableVersionCreate'>,
      ) => command(
        () => productionApi.createVersion(dealId, deliverableId, body),
        production(dealId, deliverableId),
      ),
      startEvaluation: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        body: ApiSchema<'EvaluationCreate'>,
      ) => command(
        () => productionApi.startEvaluation(
          dealId,
          deliverableId,
          versionId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
      completeEvaluation: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        evaluationId: string,
        body: ApiSchema<'EvaluationComplete'>,
      ) => command(
        () => productionApi.completeEvaluation(
          dealId,
          deliverableId,
          versionId,
          evaluationId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
      addFinding: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        body: ApiSchema<'FindingCreate'>,
      ) => command(
        () => productionApi.addFinding(
          dealId,
          deliverableId,
          versionId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
      resolveFinding: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        findingId: string,
        body: ApiSchema<'FindingResolution'>,
      ) => command(
        () => productionApi.resolveFinding(
          dealId,
          deliverableId,
          versionId,
          findingId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
      startReview: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        body: ApiSchema<'ReviewSessionCreate'>,
      ) => command(
        () => productionApi.startReview(
          dealId,
          deliverableId,
          versionId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
      actOnReview: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        reviewId: string,
        body: ApiSchema<'ReviewSessionAction'>,
      ) => command(
        () => productionApi.actOnReview(
          dealId,
          deliverableId,
          versionId,
          reviewId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
      addCorrection: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        body: ApiSchema<'CorrectionCreate'>,
      ) => command(
        () => productionApi.addCorrection(
          dealId,
          deliverableId,
          versionId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
      decideAcceptance: (
        dealId: string,
        deliverableId: string,
        versionId: string,
        body: ApiSchema<'AcceptanceCreate'>,
      ) => command(
        () => productionApi.decideAcceptance(
          dealId,
          deliverableId,
          versionId,
          body,
        ),
        () => invalidateProductionVersion(
          queryClient,
          workspaceId,
          dealId,
          deliverableId,
          versionId,
        ),
      ),
    },

    decision: {
      createPackage: (
        dealId: string,
        body: ApiSchema<'DecisionPackageCreate'>,
      ) => command(
        () => creApi.createDecisionPackage(dealId, body),
        decisions(dealId),
      ),
      decideCheckpoint: (
        dealId: string,
        packageId: string,
        checkpointId: string,
        body: ApiSchema<'CheckpointDecision'>,
      ) => command(
        () => creApi.decideCheckpoint(
          dealId,
          packageId,
          checkpointId,
          body,
        ),
        decisions(dealId),
      ),
      finalize: (
        dealId: string,
        packageId: string,
        body: ApiSchema<'FinalDecision'>,
      ) => command(
        () => creApi.finalizeDecisionPackage(dealId, packageId, body),
        decisions(dealId),
      ),
      recordOutcome: (
        dealId: string,
        body: ApiSchema<'DealOutcomeCreate'>,
      ) => command(
        () => creApi.recordDealOutcome(dealId, body),
        decisions(dealId),
      ),
    },
  };
}

export type ExperienceCommands = ReturnType<typeof createExperienceCommands>;
