import { beforeEach, describe, expect, it, vi } from 'vitest';

const { creApi, productionApi } = vi.hoisted(() => ({
  creApi: {
    getTabularReview: vi.fn(),
    getTabularGrid: vi.fn(),
    listTabularComments: vi.fn(),
    listTabularActivity: vi.fn(),
    getTabularRun: vi.fn(),
  },
  productionApi: {
    getDeliverable: vi.fn(),
    listVersions: vi.fn(),
    getVersion: vi.fn(),
    getMetrics: vi.fn(),
  },
}));

vi.mock('@/lib/api/cre', () => ({ creApi }));
vi.mock('@/lib/api/production', () => ({ productionApi }));

import {
  loadProductionAcceptance,
  loadProductionDeliverable,
  loadTabularReview,
  loadTabularRun,
} from '@/lib/experience';

describe('headless professional work-product loaders', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads a complete Tabular review surface without treating it as Deal evidence', async () => {
    creApi.getTabularReview.mockResolvedValue({ id: 'review-1' });
    creApi.getTabularGrid.mockResolvedValue({ rows: [], columns: [] });
    creApi.listTabularComments.mockResolvedValue([{ id: 'comment-1' }]);
    creApi.listTabularActivity.mockResolvedValue({ items: [] });
    creApi.getTabularRun.mockResolvedValue({ id: 'run-1' });

    await expect(
      loadTabularReview('deal-1', 'review-1', { offset: 25, limit: 25 }),
    ).resolves.toEqual({
      review: { id: 'review-1' },
      grid: { rows: [], columns: [] },
      comments: [{ id: 'comment-1' }],
      activity: { items: [] },
    });
    expect(creApi.getTabularGrid).toHaveBeenCalledWith(
      'deal-1',
      'review-1',
      { offset: 25, limit: 25 },
    );
    await expect(
      loadTabularRun('deal-1', 'review-1', 'run-1'),
    ).resolves.toEqual({ id: 'run-1' });
  });

  it('loads professional acceptance as version state plus measured review cost', async () => {
    productionApi.getDeliverable.mockResolvedValue({ deliverable_id: 'output-1' });
    productionApi.listVersions.mockResolvedValue({ versions: [{ version_id: 'v1' }] });
    productionApi.getVersion.mockResolvedValue({
      version: { version_id: 'v1' },
      evaluations: [{ status: 'passed' }],
      findings: [],
      review_sessions: [{ status: 'completed' }],
      corrections: [],
      acceptances: [{ decision: 'accepted' }],
    });
    productionApi.getMetrics.mockResolvedValue({
      internal_hrcad: 125,
      first_pass_acceptance: true,
    });

    await expect(
      loadProductionDeliverable('deal-1', 'output-1'),
    ).resolves.toEqual({
      deliverable: { deliverable_id: 'output-1' },
      versions: { versions: [{ version_id: 'v1' }] },
    });
    await expect(
      loadProductionAcceptance('deal-1', 'output-1', 'v1'),
    ).resolves.toMatchObject({
      version: {
        version: { version_id: 'v1' },
        acceptances: [{ decision: 'accepted' }],
      },
      metrics: { internal_hrcad: 125, first_pass_acceptance: true },
    });
  });
});
