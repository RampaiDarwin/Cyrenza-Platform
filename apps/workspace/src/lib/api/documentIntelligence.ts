import { get, patch, post } from './client';
import type { ApiSchema } from './contract';

export type DocumentInterpretationList =
  ApiSchema<'DocumentInterpretationRunListResponse'>;
export type CandidateFact = ApiSchema<'CandidateFactResponse'>;
export type CandidateFactList = ApiSchema<'CandidateFactListResponse'>;
export type DocumentRelationship = ApiSchema<'DocumentRelationshipResponse'>;
export type DocumentRelationshipList =
  ApiSchema<'DocumentRelationshipListResponse'>;
export type DocumentExtractionRun = ApiSchema<'ExtractionRunResponse'>;

function documentPath(dealId: string, documentId: string): string {
  return `/deals/${dealId}/documents/${documentId}`;
}

export const documentIntelligenceApi = {
  queueInterpretation: (dealId: string, documentId: string) =>
    post<ApiSchema<'InterpretationQueuedResponse'>>(
      `${documentPath(dealId, documentId)}/interpret`,
    ),

  listInterpretations: (dealId: string, documentId: string) =>
    get<DocumentInterpretationList>(
      `${documentPath(dealId, documentId)}/interpretations`,
    ),

  listCandidateFacts: (
    dealId: string,
    documentId: string,
    admissionStatus?: CandidateFact['admission_status'],
  ) => get<CandidateFactList>(
    `${documentPath(dealId, documentId)}/candidate-facts`,
    admissionStatus ? { admission_status: admissionStatus } : undefined,
  ),

  decideCandidateFact: (
    dealId: string,
    documentId: string,
    candidateId: string,
    body: ApiSchema<'CandidateDecision'>,
  ) => patch<ApiSchema<'CandidateFactDecisionResponse'>>(
    `${documentPath(dealId, documentId)}/candidate-facts/${candidateId}`,
    body,
  ),

  listRelationships: (
    dealId: string,
    status?: DocumentRelationship['status'],
  ) => get<DocumentRelationshipList>(
    `/deals/${dealId}/document-relationships`,
    status ? { status } : undefined,
  ),

  decideRelationship: (
    dealId: string,
    relationshipId: string,
    body: ApiSchema<'RelationshipDecision'>,
  ) => patch<ApiSchema<'DocumentRelationshipDecisionResponse'>>(
    `/deals/${dealId}/document-relationships/${relationshipId}`,
    body,
  ),

  listExtractionRuns: (dealId: string, documentId: string) =>
    get<DocumentExtractionRun[]>(
      `${documentPath(dealId, documentId)}/extraction-runs`,
    ),

  reextract: (dealId: string, documentId: string) =>
    post<ApiSchema<'DocumentReextractionQueuedResponse'>>(
      `${documentPath(dealId, documentId)}/reextract`,
    ),
};
