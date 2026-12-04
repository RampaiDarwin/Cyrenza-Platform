import { describe, expect, it } from 'vitest';
import {
  ApiError,
  ConflictError,
  NetworkError,
  NotFoundError,
  ValidationError,
} from '@/lib/api/errors';
import {
  classifyExperienceFailure,
  resolveExperienceResource,
} from '@/lib/experience';

describe('experience application state', () => {
  it('distinguishes denied, missing, stale, invalid, and offline failures', () => {
    expect(
      classifyExperienceFailure(new ApiError('Denied', 'E4000', 403)).kind,
    ).toBe('denied');
    expect(classifyExperienceFailure(new NotFoundError('Missing')).kind).toBe(
      'missing',
    );
    expect(classifyExperienceFailure(new ConflictError('Changed')).kind).toBe(
      'stale',
    );
    expect(
      classifyExperienceFailure(new ValidationError('Invalid', {})).kind,
    ).toBe('invalid');
    expect(classifyExperienceFailure(new NetworkError('Offline')).kind).toBe(
      'offline',
    );
  });

  it('keeps loading, refresh, empty, filtered-empty, partial, and ready distinct', () => {
    expect(resolveExperienceResource({ isLoading: true })).toEqual({
      kind: 'loading',
    });
    expect(
      resolveExperienceResource({ data: [1], isRefreshing: true }),
    ).toEqual({
      kind: 'refreshing',
      data: [1],
    });
    expect(resolveExperienceResource({ data: [], isEmpty: true })).toEqual({
      kind: 'empty',
      data: [],
    });
    expect(
      resolveExperienceResource({
        data: [],
        isEmpty: true,
        hasActiveFilters: true,
      }),
    ).toEqual({ kind: 'filtered_empty', data: [] });
    expect(
      resolveExperienceResource({
        data: { completed: 9 },
        partialErrors: [new Error('One source failed')],
      }),
    ).toMatchObject({ kind: 'partial', data: { completed: 9 } });
    expect(resolveExperienceResource({ data: { dealId: 'deal-1' } })).toEqual({
      kind: 'ready',
      data: { dealId: 'deal-1' },
    });
  });

  it('exposes denied, missing, and stale as first-class application states', () => {
    expect(
      resolveExperienceResource({
        error: new ApiError('Denied', 'E4000', 403),
      }).kind,
    ).toBe('denied');
    expect(
      resolveExperienceResource({ error: new NotFoundError('Missing') }).kind,
    ).toBe('missing');
    expect(
      resolveExperienceResource({ error: new ConflictError('Changed') }).kind,
    ).toBe('stale');
  });

  it('does not turn a refresh error into a total failure when partial data is preserved', () => {
    const state = resolveExperienceResource({
      data: { rows: 20 },
      error: new ApiError('Refresh failed', 'E1001', 503),
    });
    expect(state.kind).toBe('partial');
    if (state.kind === 'partial') {
      expect(state.data.rows).toBe(20);
      expect(state.failures[0]).toMatchObject({
        kind: 'unavailable',
        retryable: true,
      });
    }
  });
});
