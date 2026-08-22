import { describe, expect, it } from 'vitest';
import { experienceKeys } from '@/lib/experience';

describe('experience query keys', () => {
  it('scopes every Deal and Firm Intelligence cache to the active workspace', () => {
    expect(experienceKeys.deals.position('workspace-1', 'deal-1')).toEqual([
      'cyrenza-experience',
      'workspace',
      'workspace-1',
      'deals',
      'deal-1',
      'position',
    ]);
    expect(experienceKeys.deals.position('workspace-2', 'deal-1')).not.toEqual(
      experienceKeys.deals.position('workspace-1', 'deal-1'),
    );
    expect(
      experienceKeys.firmIntelligence.standard('workspace-1', 'standard-1'),
    ).toContain('workspace-1');
  });

  it('keeps list filters and typed record identities in the cache key', () => {
    expect(
      experienceKeys.deals.list('workspace-1', {
        status: 'active',
        attention_only: true,
      }),
    ).toEqual([
      'cyrenza-experience',
      'workspace',
      'workspace-1',
      'deals',
      'list',
      { status: 'active', attention_only: true },
    ]);
    expect(
      experienceKeys.firmIntelligence.record('workspace-1', 'record-1'),
    ).not.toEqual(
      experienceKeys.firmIntelligence.underwritingPrecedent(
        'workspace-1',
        'record-1',
      ),
    );
  });
});
