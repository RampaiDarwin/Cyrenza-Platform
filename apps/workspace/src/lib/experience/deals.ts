import {
  creApi,
  type AnalysisRunDetailContract,
  type DealBriefContract,
  type DealDetailContract,
  type DealDocument,
  type DealListContract,
  type DealListParams,
  type DealPropertyLinkListContract,
  type DecisionAuthority,
  type DecisionActivityContract,
  type DecisionPackageDetailContract,
  type DecisionPackageListContract,
  type DiligenceIssue,
  type ProfessionalWorkContract,
  type ProfessionalWorkDetail,
  type ProfessionalWorkListContract,
  type ProfessionalWorkRevision,
  type TabularReviewContract,
} from '@/lib/api/cre';
import {
  productionApi,
  type ProductionDeliverable,
} from '@/lib/api/production';
import { vaultApi } from '@/lib/api/vault';
import type { VaultFile } from '@/lib/api/types';
import type { VaultFileVersion } from '@/lib/api/vault';

export interface DealPositionExperience {
  detail: DealDetailContract;
  brief: DealBriefContract;
  properties: DealPropertyLinkListContract;
  work: ProfessionalWorkListContract;
  workContract: ProfessionalWorkContract;
}

export interface DealRoomExperience {
  detail: DealDetailContract;
  documents: DealDocument[];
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
}

export interface AnalysisWorkExperience extends DealWorkBaseExperience {
  naturalSurface: 'analysis';
  runs: AnalysisRunDetailContract[];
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
  selected?: {
    detail: DecisionPackageDetailContract;
    authority: DecisionAuthority;
    activity: DecisionActivityContract;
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
  const [detail, brief, properties, work, workContract] = await Promise.all([
    creApi.getDeal(dealId),
    creApi.getDealBrief(dealId),
    creApi.listDealProperties(dealId),
    creApi.listProfessionalWork(dealId),
    creApi.getProfessionalWorkContract(),
  ]);
  return { detail, brief, properties, work, workContract };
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
      const reviews = await Promise.all(
        componentIds(work, 'tabular_review').map((reviewId) =>
          creApi.getTabularReview(dealId, reviewId),
        ),
      );
      return { naturalSurface: 'tabular', work, revisions, reviews };
    }
    case 'analysis': {
      const runs = await Promise.all(
        componentIds(work, 'analysis_run').map((runId) =>
          creApi.getUnderwritingRun(dealId, runId),
        ),
      );
      return { naturalSurface: 'analysis', work, revisions, runs };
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
  const [detail, documentResponse] = await Promise.all([
    creApi.getDeal(dealId),
    creApi.listDocuments(dealId),
  ]);
  return { detail, documents: documentResponse.documents };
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
  const packages = await creApi.listDecisionPackages(dealId);
  if (!decisionPackageId) return { packages };

  const [detail, activity] = await Promise.all([
    creApi.getDecisionPackage(dealId, decisionPackageId),
    creApi.getDecisionActivity(dealId, decisionPackageId),
  ]);
  const authority = await creApi.getDecisionAuthority(
    dealId,
    detail.package.decision_gate_type,
  );
  return { packages, selected: { detail, authority, activity } };
}
