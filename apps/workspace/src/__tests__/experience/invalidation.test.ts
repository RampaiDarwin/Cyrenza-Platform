import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import {
  invalidateDealExperience,
  invalidateTabular,
  invalidateWorkspaceExperience,
} from '@/lib/experience';

function clientWithSpy() {
  const client = new QueryClient();
  return {
    client,
    invalidate: vi.spyOn(client, 'invalidateQueries').mockResolvedValue(undefined),
  };
}

describe('canonical experience invalidation', () => {
  it('invalidates a workspace, Deal context, and Tabular identity independently', async () => {
    const { client, invalidate } = clientWithSpy();
    await invalidateWorkspaceExperience(client, 'workspace-1');
    await invalidateDealExperience(client, 'workspace-1', 'deal-1');
    await invalidateTabular(client, 'workspace-1', 'table-1');
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['cyrenza-experience', 'workspace', 'workspace-1'],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['cyrenza-experience', 'workspace', 'workspace-1', 'deals', 'deal-1'],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['cyrenza-experience', 'workspace', 'workspace-1', 'tabular', 'table-1'],
    });
  });
});
