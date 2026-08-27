import {
  creApi,
  type AnalysisRunDetailContract,
  type DealBriefContract,
  type DealActivityContract,
  type DealDetailContract,
  type DealDocument,
  type DealListContract,
  type DealListParams,
  type DealPropertyLinkListContract,
  type DealRoomContract,
  type DecisionAuthority,
  type DecisionActivityContract,
  type DecisionPackageDetailContract,
  type DecisionPackageListContract,
  type DiligenceIssue,
  type OutcomeInputSchemaContract,
  type ProfessionalWorkContract,
  type ProfessionalWorkDetail,
  type ProfessionalWorkListContract,
  type ProfessionalWorkRevision,
  type TabularReviewContract,
  type UnderwritingInputSchema,
} from '@/lib/api/cre';
import {
  productionApi,
  type ProductionDeliverable,
  type ProductionException,
} from '@/lib/api/production';
import {
  documentIntelligenceApi,
  type CandidateFact,
  type DocumentRelationship,
} from '@/lib/api/documentIntelligence';
import { vaultApi } from '@/lib/api/vault';
import type { VaultFile } from '@/lib/api/types';
import type { VaultFileVersion } from '@/lib/api/vault';

export interface DealPositionExperience {
  detail: DealDetailContract;
  brief: DealBriefContract;
  properties: DealPropertyLinkListContract;
  work: ProfessionalWorkListContract;
  workContract: ProfessionalWorkContract;
  activity: DealActivityContract;
  decisions: DecisionPackageListContract;
}

export interface DealRoomExperience {
  detail: DealDetailContract;
  register: DealRoomContract;
  documents: DealDocument[];
  documentAttention: Array<{
    documentId: string;
    candidateFacts: CandidateFact[];
    exceptions: ProductionException[];
  }>;
  proposedRelationships: DocumentRelationship[];
}

export interface DealEvidenceFileExperience {
  file: VaultFile;
  versions: VaultFileVersion[];
}

interface DealWorkBaseExperience {
  work: ProfessionalWorkDetail;
  revisions: ProfessionalWorkRevision[];
}

export interface TabularWorkExperience extends DealWorkBaseExperience {
  naturalSurface: 'tabular';
  reviews: TabularReviewContract[];
  documents: DealDocument[];
}

export interface AnalysisWorkExperience extends DealWorkBaseExperience {
  naturalSurface: 'analysis';
  runs: AnalysisRunDetailContract[];
  schema: UnderwritingInputSchema;
  deliverables: ProductionDeliverable[];
}

export interface DiligenceWorkExperience extends DealWorkBaseExperience {
  naturalSurface: 'diligence';
  issues: DiligenceIssue[];
}

export interface DeliverableWorkExperience extends DealWorkBaseExperience {
  naturalSurface: 'deliverable';
  deliverables: ProductionDeliverable[];
}

export type DealWorkExperience =
  | TabularWorkExperience
  | AnalysisWorkExperience
  | DiligenceWorkExperience
  | DeliverableWorkExperience;

export interface DealDecisionsExperience {
  packages: DecisionPackageListContract;
  runs: AnalysisRunDetailContract[];
  selected?: {
    detail: DecisionPackageDetailContract;
    authority: DecisionAuthority;
    activity: DecisionActivityContract;
    outcomeSchema?: OutcomeInputSchemaContract;
  };
}

function componentIds(
  work: ProfessionalWorkDetail,
  componentType: string,
): string[] {
  return work.components
    .filter((component) => component.component_type === componentType)
    .map((component) => component.component_id);
}

export function loadDealList(
  workspaceId: string,
  params: DealListParams = {},
): Promise<DealListContract> {
  return creApi.listDeals(workspaceId, params);
}

export async function loadDealPosition(
  dealId: string,
): Promise<DealPositionExperience> {
  const [detail, brief, properties, work, workContract, activity, decisions] = await Promise.all([
    creApi.getDeal(dealId),
    creApi.getDealBrief(dealId),
    creApi.listDealProperties(dealId),
    creApi.listProfessionalWork(dealId),
    creApi.getProfessionalWorkContract(),
    creApi.getDealActivity(dealId, { limit: 20 }),
    creApi.listDecisionPackages(dealId),
  ]);
  return { detail, brief, properties, work, workContract, activity, decisions };
}

export async function loadDealWork(
  dealId: string,
  professionalWorkId: string,
): Promise<DealWorkExperience> {
  const [envelope, revisions] = await Promise.all([
    creApi.getProfessionalWork(dealId, professionalWorkId),
    creApi.listProfessionalWorkRevisions(dealId, professionalWorkId),
  ]);
  const work = envelope.professional_work;

  switch (work.natural_surface) {
    case 'tabular': {
      const [reviews, documents] = await Promise.all([
        Promise.all(componentIds(work, 'tabular_review').map((reviewId) =>
          creApi.getTabularReview(dealId, reviewId),
        )),
        creApi.listDocuments(dealId),
      ]);
      return {
        naturalSurface: 'tabular',
        work,
        revisions,
        reviews,
        documents: documents.documents,
      };
    }
    case 'analysis': {
      const [runs, schema, deliverables] = await Promise.all([
        Promise.all(componentIds(work, 'analysis_run').map((runId) =>
          creApi.getUnderwritingRun(dealId, runId),
        )),
        creApi.getUnderwritingInputSchema(dealId),
        Promise.all(componentIds(work, 'deliverable').map((deliverableId) =>
          productionApi.getDeliverable(dealId, deliverableId),
        )),
      ]);
      return {
        naturalSurface: 'analysis',
        work,
        revisions,
        runs,
        schema,
        deliverables,
      };
    }
    case 'diligence': {
      const ids = new Set(componentIds(work, 'diligence_issue'));
      const response =
        ids.size > 0 ? await creApi.listDiligenceIssues(dealId) : undefined;
      const issues =
        response?.issues.filter((issue) => ids.has(issue.issue_id)) ?? [];
      return { naturalSurface: 'diligence', work, revisions, issues };
    }
    case 'deliverable': {
      const deliverables = await Promise.all(
        componentIds(work, 'deliverable').map((deliverableId) =>
          productionApi.getDeliverable(dealId, deliverableId),
        ),
      );
      return { naturalSurface: 'deliverable', work, revisions, deliverables };
    }
  }
}

export async function loadDealRoom(
  dealId: string,
): Promise<DealRoomExperience> {
  const [detail, register, documentResponse, relationshipResponse, openExceptions] = await Promise.all([
    creApi.getDeal(dealId),
    creApi.getDealRoom(dealId, { limit: 100 }),
    creApi.listDocuments(dealId),
    documentIntelligenceApi.listRelationships(dealId, 'proposed'),
    productionApi.listExceptions(dealId, { status: 'open' }),
  ]);
  const candidateResponses = await Promise.all(
    documentResponse.documents.map((document) =>
      documentIntelligenceApi.listCandidateFacts(
        dealId,
        document.document_id,
        'needs_review',
      ),
    ),
  );
  const clientExceptions = openExceptions.filter(
    (exception) => exception.route !== 'system_production',
  );
  return {
    detail,
    register,
    documents: documentResponse.documents,
    documentAttention: documentResponse.documents.map((document, index) => ({
      documentId: document.document_id,
      candidateFacts: candidateResponses[index].candidates,
      exceptions: clientExceptions.filter(
        (exception) => exception.deal_document_id === document.document_id,
      ),
    })),
    proposedRelationships: relationshipResponse.relationships,
  };
}

export async function loadDealEvidenceFile(
  fileId: string,
): Promise<DealEvidenceFileExperience> {
  const [file, versions] = await Promise.all([
    vaultApi.getFile(fileId),
    vaultApi.listVersions(fileId),
  ]);
  return { file, versions };
}

export async function loadDealDecisions(
  dealId: string,
  decisionPackageId?: string,
): Promise<DealDecisionsExperience> {
  const [packages, runList] = await Promise.all([
    creApi.listDecisionPackages(dealId),
    creApi.listUnderwritingRuns(dealId),
  ]);
  const runs = await Promise.all(
    runList.runs.map((run) => creApi.getUnderwritingRun(dealId, run.run_id)),
  );
  if (!decisionPackageId) return { packages, runs };

  const [detail, activity] = await Promise.all([
    creApi.getDecisionPackage(dealId, decisionPackageId),
    creApi.getDecisionActivity(dealId, decisionPackageId),
  ]);
  const authority = await creApi.getDecisionAuthority(
    dealId,
    detail.package.decision_gate_type,
  );
  const outcomeSchema = detail.decision && detail.capabilities.can_record_outcome
    ? await creApi.getDealOutcomeInputSchema(dealId)
    : undefined;
  return {
    packages,
    runs,
    selected: { detail, authority, activity, outcomeSchema },
  };
}
