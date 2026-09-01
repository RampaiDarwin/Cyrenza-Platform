import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExperienceRouteProvider, useExperienceRoute } from '@/lib/experience';

describe('experience route context', () => {
  it('preserves the canonical Tabular identity below the persistent shell', () => {
    const { result } = renderHook(() => useExperienceRoute(), {
      wrapper: ({ children }) => (
        <ExperienceRouteProvider value={{ route: 'tabular', tabularId: 'table-1' }}>
          {children}
        </ExperienceRouteProvider>
      ),
    });
    expect(result.current).toEqual({ route: 'tabular', tabularId: 'table-1' });
  });
});
