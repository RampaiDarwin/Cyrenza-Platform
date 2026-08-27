import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi, documentIntelligenceApi, productionApi, vaultApi } = vi.hoisted(() => ({
  creApi: {
    listDeals: vi.fn(),
    getDeal: vi.fn(),
    getDealActivity: vi.fn(),
    getDealRoom: vi.fn(),
    getDealBrief: vi.fn(),
    listDealProperties: vi.fn(),
    listProfessionalWork: vi.fn(),
    getProfessionalWorkContract: vi.fn(),
    getProfessionalWork: vi.fn(),
    listProfessionalWorkRevisions: vi.fn(),
    getTabularReview: vi.fn(),
    getUnderwritingRun: vi.fn(),
    getUnderwritingInputSchema: vi.fn(),
    listDiligenceIssues: vi.fn(),
    listDocuments: vi.fn(),
    listDecisionPackages: vi.fn(),
    listUnderwritingRuns: vi.fn(),
    getDecisionPackage: vi.fn(),
    getDecisionAuthority: vi.fn(),
    getDecisionActivity: vi.fn(),
  },
  productionApi: {
    getDeliverable: vi.fn(),
    listExceptions: vi.fn(),
  },
  documentIntelligenceApi: {
    listCandidateFacts: vi.fn(),
    listRelationships: vi.fn(),
  },
  vaultApi: {
    getFile: vi.fn(),
    listVersions: vi.fn(),
  },
}));

vi.mock('@/lib/api/cre', () => ({ creApi }));
vi.mock('@/lib/api/documentIntelligence', () => ({ documentIntelligenceApi }));
vi.mock('@/lib/api/production', () => ({ productionApi }));
vi.mock('@/lib/api/vault', () => ({ vaultApi }));

import {
  loadDealDecisions,
  loadDealEvidenceFile,
  loadDealList,
  loadDealPosition,
  loadDealRoom,
  loadDealWork,
} from '@/lib/experience';

function work(
  naturalSurface: 'tabular' | 'analysis' | 'diligence' | 'deliverable',
  componentType: string,
) {
  return {
    professional_work: {
      professional_work_id: 'work-1',
      natural_surface: naturalSurface,
      components: [
        {
          component_id: 'component-1',
          component_type: componentType,
          role: 'primary',
          created_at: '2026-08-22T00:00:00Z',
        },
      ],
    },
  };
}

describe('headless Deal experience loaders', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads the Deal list from the composed server read model', async () => {
    creApi.listDeals.mockResolvedValue({ deals: [], count: 0 });
    await expect(
      loadDealList('workspace-1', { status: 'active' }),
    ).resolves.toEqual({ deals: [], count: 0 });
    expect(creApi.listDeals).toHaveBeenCalledWith('workspace-1', {
      status: 'active',
    });
  });

  it('loads Deal position and the backend-owned work contract together', async () => {
    creApi.getDeal.mockResolvedValue({ deal: { deal_id: 'deal-1' } });
    creApi.getDealBrief.mockResolvedValue({ brief: { deal_id: 'deal-1' } });
    creApi.listDealProperties.mockResolvedValue({
      properties: [{ property_id: 'property-1' }],
    });
    creApi.listProfessionalWork.mockResolvedValue({
      professional_work: [{ professional_work_id: 'work-1' }],
    });
    creApi.getProfessionalWorkContract.mockResolvedValue({
      statuses: ['scoped'],
    });
    creApi.getDealActivity.mockResolvedValue({ events: [] });
    creApi.listDecisionPackages.mockResolvedValue({ packages: [] });
    await expect(loadDealPosition('deal-1')).resolves.toEqual({
      detail: { deal: { deal_id: 'deal-1' } },
      brief: { brief: { deal_id: 'deal-1' } },
      properties: { properties: [{ property_id: 'property-1' }] },
      work: { professional_work: [{ professional_work_id: 'work-1' }] },
      workContract: { statuses: ['scoped'] },
      activity: { events: [] },
      decisions: { packages: [] },
    });
  });

  it('resolves Tabular from the returned natural surface and attached component', async () => {
    creApi.getProfessionalWork.mockResolvedValue(
      work('tabular', 'tabular_review'),
    );
    creApi.listProfessionalWorkRevisions.mockResolvedValue([{ version: 1 }]);
    creApi.getTabularReview.mockResolvedValue({ id: 'component-1' });
    creApi.listDocuments.mockResolvedValue({
      documents: [{ document_id: 'document-1' }],
    });
    const result = await loadDealWork('deal-1', 'work-1');
    expect(result).toMatchObject({
      naturalSurface: 'tabular',
      reviews: [{ id: 'component-1' }],
      documents: [{ document_id: 'document-1' }],
      revisions: [{ version: 1 }],
    });
    expect(creApi.getTabularReview).toHaveBeenCalledWith(
      'deal-1',
      'component-1',
    );
  });

  it('resolves deterministic Analysis without exposing it as a permanent Deal module', async () => {
    creApi.getProfessionalWork.mockResolvedValue({
      professional_work: {
        ...work('analysis', 'analysis_run').professional_work,
        components: [
          {
            component_id: 'component-1',
            component_type: 'analysis_run',
            role: 'primary',
            created_at: '2026-08-22T00:00:00Z',
          },
          {
            component_id: 'deliverable-1',
            component_type: 'deliverable',
            role: 'output',
            created_at: '2026-08-22T00:00:00Z',
          },
        ],
      },
    });
    creApi.listProfessionalWorkRevisions.mockResolvedValue([]);
    creApi.getUnderwritingRun.mockResolvedValue({
      run: { run_id: 'component-1' },
    });
    creApi.getUnderwritingInputSchema.mockResolvedValue({
      deal_type: 'acquisition',
      fields: [],
    });
    productionApi.getDeliverable.mockResolvedValue({
      deliverable_id: 'deliverable-1',
    });
    await expect(loadDealWork('deal-1', 'work-1')).resolves.toMatchObject({
      naturalSurface: 'analysis',
      runs: [{ run: { run_id: 'component-1' } }],
      schema: { deal_type: 'acquisition', fields: [] },
      deliverables: [{ deliverable_id: 'deliverable-1' }],
    });
  });

  it('loads only diligence findings attached to the selected work', async () => {
    creApi.getProfessionalWork.mockResolvedValue(
      work('diligence', 'diligence_issue'),
    );
    creApi.listProfessionalWorkRevisions.mockResolvedValue([]);
    creApi.listDiligenceIssues.mockResolvedValue({
      issues: [{ issue_id: 'component-1' }, { issue_id: 'other-issue' }],
    });
    await expect(loadDealWork('deal-1', 'work-1')).resolves.toMatchObject({
      naturalSurface: 'diligence',
      issues: [{ issue_id: 'component-1' }],
    });
  });

  it('loads accepted-output infrastructure through attached deliverables', async () => {
    creApi.getProfessionalWork.mockResolvedValue(
      work('deliverable', 'deliverable'),
    );
    creApi.listProfessionalWorkRevisions.mockResolvedValue([]);
    productionApi.getDeliverable.mockResolvedValue({
      deliverable_id: 'component-1',
    });
    await expect(loadDealWork('deal-1', 'work-1')).resolves.toMatchObject({
      naturalSurface: 'deliverable',
      deliverables: [{ deliverable_id: 'component-1' }],
    });
  });

  it('loads Deal Room as Deal context plus governed evidence, not work products', async () => {
    creApi.getDeal.mockResolvedValue({ deal: { deal_id: 'deal-1' } });
    creApi.getDealRoom.mockResolvedValue({ evidence: [], total: 0 });
    creApi.listDocuments.mockResolvedValue({
      documents: [{ document_id: 'document-1' }],
    });
    documentIntelligenceApi.listCandidateFacts.mockResolvedValue({
      candidates: [{ candidate_fact_id: 'candidate-1' }],
      count: 1,
    });
    documentIntelligenceApi.listRelationships.mockResolvedValue({
      relationships: [{ relationship_id: 'relationship-1' }],
      count: 1,
    });
    productionApi.listExceptions.mockResolvedValue([
      {
        production_exception_id: 'client-exception',
        deal_document_id: 'document-1',
        route: 'client_evidence',
      },
      {
        production_exception_id: 'system-exception',
        deal_document_id: 'document-1',
        route: 'system_production',
      },
    ]);
    await expect(loadDealRoom('deal-1')).resolves.toEqual({
      detail: { deal: { deal_id: 'deal-1' } },
      register: { evidence: [], total: 0 },
      documents: [{ document_id: 'document-1' }],
      documentAttention: [{
        documentId: 'document-1',
        candidateFacts: [{ candidate_fact_id: 'candidate-1' }],
        exceptions: [{
          production_exception_id: 'client-exception',
          deal_document_id: 'document-1',
          route: 'client_evidence',
        }],
      }],
      proposedRelationships: [{ relationship_id: 'relationship-1' }],
    });
    expect(documentIntelligenceApi.listCandidateFacts).toHaveBeenCalledWith(
      'deal-1',
      'document-1',
      'needs_review',
    );
    expect(documentIntelligenceApi.listRelationships).toHaveBeenCalledWith(
      'deal-1',
      'proposed',
    );
    expect(productionApi.listExceptions).toHaveBeenCalledWith('deal-1', {
      status: 'open',
    });
    expect(creApi.getTabularReview).not.toHaveBeenCalled();
    expect(creApi.getUnderwritingRun).not.toHaveBeenCalled();
  });

  it('loads a canonical Vault file and versions without duplicating Deal evidence', async () => {
    vaultApi.getFile.mockResolvedValue({ id: 'file-1' });
    vaultApi.listVersions.mockResolvedValue([{ version: 2 }]);
    await expect(loadDealEvidenceFile('file-1')).resolves.toEqual({
      file: { id: 'file-1' },
      versions: [{ version: 2 }],
    });
  });

  it('loads authority from the selected Decision gate instead of assuming final committee approval', async () => {
    creApi.listDecisionPackages.mockResolvedValue({
      packages: [{ package_id: 'package-1' }],
    });
    creApi.listUnderwritingRuns.mockResolvedValue({
      runs: [{ run_id: 'run-1' }],
    });
    creApi.getUnderwritingRun.mockResolvedValue({ run: { run_id: 'run-1' } });
    creApi.getDecisionPackage.mockResolvedValue({
      package: { package_id: 'package-1', decision_gate_type: 'preliminary' },
    });
    creApi.getDecisionAuthority.mockResolvedValue({
      mode: 'delegated_individual',
    });
    creApi.getDecisionActivity.mockResolvedValue({
      deal_id: 'deal-1',
      package_id: 'package-1',
      events: [{ event_type: 'package_submitted' }],
    });
    const result = await loadDealDecisions('deal-1', 'package-1');
    expect(result.runs).toEqual([{ run: { run_id: 'run-1' } }]);
    expect(result.selected).toEqual({
      detail: {
        package: { package_id: 'package-1', decision_gate_type: 'preliminary' },
      },
      authority: { mode: 'delegated_individual' },
      activity: {
        deal_id: 'deal-1',
        package_id: 'package-1',
        events: [{ event_type: 'package_submitted' }],
      },
    });
    expect(creApi.getDecisionAuthority).toHaveBeenCalledWith(
      'deal-1',
      'preliminary',
    );
  });
});
