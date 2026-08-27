import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, patch, post } = vi.hoisted(() => ({
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ get, patch, post }));

import { connectionsApi } from '@/lib/api/connections';
import { documentIntelligenceApi } from '@/lib/api/documentIntelligence';
import { productionApi } from '@/lib/api/production';
import { valuationApi } from '@/lib/api/valuation';

describe('current backend professional-state clients', () => {
  beforeEach(() => vi.clearAllMocks());

  it('uses the governed document interpretation and admission routes', () => {
    documentIntelligenceApi.queueInterpretation('deal-1', 'document-1');
    documentIntelligenceApi.listInterpretations('deal-1', 'document-1');
    documentIntelligenceApi.listCandidateFacts('deal-1', 'document-1', 'needs_review');
    documentIntelligenceApi.decideCandidateFact(
      'deal-1',
      'document-1',
      'candidate-1',
      { decision: 'approved' },
    );
    documentIntelligenceApi.listRelationships('deal-1', 'proposed');
    documentIntelligenceApi.decideRelationship(
      'deal-1',
      'relationship-1',
      { decision: 'confirmed' },
    );
    documentIntelligenceApi.listExtractionRuns('deal-1', 'document-1');
    documentIntelligenceApi.reextract('deal-1', 'document-1');

    expect(post).toHaveBeenCalledWith('/deals/deal-1/documents/document-1/interpret');
    expect(get).toHaveBeenCalledWith('/deals/deal-1/documents/document-1/interpretations');
    expect(get).toHaveBeenCalledWith(
      '/deals/deal-1/documents/document-1/candidate-facts',
      { admission_status: 'needs_review' },
    );
    expect(patch).toHaveBeenCalledWith(
      '/deals/deal-1/documents/document-1/candidate-facts/candidate-1',
      { decision: 'approved' },
    );
    expect(get).toHaveBeenCalledWith(
      '/deals/deal-1/document-relationships',
      { status: 'proposed' },
    );
    expect(patch).toHaveBeenCalledWith(
      '/deals/deal-1/document-relationships/relationship-1',
      { decision: 'confirmed' },
    );
    expect(get).toHaveBeenCalledWith(
      '/deals/deal-1/documents/document-1/extraction-runs',
    );
    expect(post).toHaveBeenCalledWith('/deals/deal-1/documents/document-1/reextract');
  });

  it('connects governed valuation, production exceptions, and proof signals', () => {
    valuationApi.listRuns('deal-1', 'work-1');
    valuationApi.getRun('deal-1', 'valuation-1');
    valuationApi.reviewRun('deal-1', 'valuation-1', {
      review_status: 'approved',
      note: 'Approved against the accepted evidence snapshot.',
    });
    productionApi.listExceptions('deal-1', {
      status: 'open',
      route: 'client_evidence',
    });
    productionApi.resolveException('deal-1', 'exception-1', {
      resolution: 'The client supplied the executed amendment.',
    });
    productionApi.recordDelegationSignal(
      'deal-1',
      'deliverable-1',
      'version-1',
      {
        signal: 'repeat_scope',
        note: 'Delegate the next comparable acquisition review.',
      },
    );
    connectionsApi.verify('connector-1');

    expect(get).toHaveBeenCalledWith('/deals/deal-1/valuation/runs', {
      professional_work_id: 'work-1',
    });
    expect(get).toHaveBeenCalledWith('/deals/deal-1/valuation/runs/valuation-1');
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/valuation/runs/valuation-1/review',
      expect.objectContaining({ review_status: 'approved' }),
    );
    expect(get).toHaveBeenCalledWith('/deals/deal-1/production-exceptions', {
      status: 'open',
      route: 'client_evidence',
    });
    expect(patch).toHaveBeenCalledWith(
      '/deals/deal-1/production-exceptions/exception-1/resolve',
      expect.objectContaining({ resolution: expect.any(String) }),
    );
    expect(post).toHaveBeenCalledWith(
      '/deals/deal-1/production-deliverables/deliverable-1/versions/version-1/delegation-signal',
      expect.objectContaining({ signal: 'repeat_scope' }),
    );
    expect(post).toHaveBeenCalledWith('/connectors/connector-1/verify');
  });
});
