import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ExperienceRouteProvider, useExperienceRoute } from '@/lib/experience';

describe('experience route context', () => {
  it('preserves the complete professional-work route below the persistent shell', () => {
    const { result } = renderHook(() => useExperienceRoute(), {
      wrapper: ({ children }) => (
        <ExperienceRouteProvider
          value={{
            route: 'deals',
            dealId: 'deal-1',
            dealDestination: 'work',
            professionalWorkId: 'work-1',
          }}
        >
          {children}
        </ExperienceRouteProvider>
      ),
    });

    expect(result.current).toEqual({
      route: 'deals',
      dealId: 'deal-1',
      dealDestination: 'work',
      professionalWorkId: 'work-1',
    });
  });
});
