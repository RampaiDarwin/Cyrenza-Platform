import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';

import {
  invalidateDealDecisions,
  invalidateDealRoom,
  invalidateDealWork,
  invalidateFirmIntelligence,
  invalidateProductionVersion,
  invalidateTabularRun,
  invalidateWorkspaceExperience,
} from '@/lib/experience';

function clientWithInvalidationSpy() {
  const client = new QueryClient();
  const invalidate = vi
    .spyOn(client, 'invalidateQueries')
    .mockResolvedValue(undefined);
  return { client, invalidate };
}

describe('experience cache invalidation', () => {
  it('can invalidate all application state belonging to one workspace', async () => {
    const { client, invalidate } = clientWithInvalidationSpy();
    await invalidateWorkspaceExperience(client, 'workspace-1');
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['cyrenza-experience', 'workspace', 'workspace-1'],
    });
  });

  it('refreshes Deal position whenever work, evidence or Decisions mutate', async () => {
    const { client, invalidate } = clientWithInvalidationSpy();

    await invalidateDealWork(client, 'workspace-1', 'deal-1');
    await invalidateDealRoom(client, 'workspace-1', 'deal-1');
    await invalidateDealDecisions(client, 'workspace-1', 'deal-1');

    const positionKey = [
      'cyrenza-experience',
      'workspace',
      'workspace-1',
      'deals',
      'deal-1',
      'position',
    ];
    expect(invalidate).toHaveBeenCalledWith({ queryKey: positionKey });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [
        'cyrenza-experience',
        'workspace',
        'workspace-1',
        'deals',
        'list',
      ],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [
        'cyrenza-experience',
        'workspace',
        'workspace-1',
        'deals',
        'deal-1',
        'work',
      ],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [
        'cyrenza-experience',
        'workspace',
        'workspace-1',
        'deals',
        'deal-1',
        'room',
      ],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [
        'cyrenza-experience',
        'workspace',
        'workspace-1',
        'deals',
        'deal-1',
        'decisions',
      ],
    });
  });

  it('invalidates only the Firm Intelligence family for a workspace', async () => {
    const { client, invalidate } = clientWithInvalidationSpy();
    await invalidateFirmIntelligence(client, 'workspace-1');
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [
        'cyrenza-experience',
        'workspace',
        'workspace-1',
        'firm-intelligence',
      ],
    });
  });

  it('invalidates the selected Tabular run and accepted production version precisely', async () => {
    const { client, invalidate } = clientWithInvalidationSpy();
    await invalidateTabularRun(
      client,
      'workspace-1',
      'deal-1',
      'review-1',
      'run-1',
    );
    await invalidateProductionVersion(
      client,
      'workspace-1',
      'deal-1',
      'deliverable-1',
      'version-1',
    );
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [
        'cyrenza-experience',
        'workspace',
        'workspace-1',
        'deals',
        'deal-1',
        'tabular',
        'review-1',
        'runs',
        'run-1',
      ],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: [
        'cyrenza-experience',
        'workspace',
        'workspace-1',
        'deals',
        'deal-1',
        'production',
        'deliverable-1',
        'versions',
        'version-1',
      ],
    });
  });
});
