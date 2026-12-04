import { describe, expect, it } from 'vitest';
import { experienceKeys } from '@/lib/experience';

describe('experience query keys', () => {
  it('keeps Deal and Tabular identities workspace-scoped without Work ownership', () => {
    expect(experienceKeys.deals.deal('workspace-1', 'deal-1')).toEqual([
      'cyrenza-experience', 'workspace', 'workspace-1', 'deals', 'deal-1',
    ]);
    expect(experienceKeys.tabular.table('workspace-1', 'table-1')).toEqual([
      'cyrenza-experience', 'workspace', 'workspace-1', 'tabular', 'table-1',
    ]);
  });
});
