'use client';

import { lazy, Suspense } from 'react';
import { isMockMode } from '@/mocks';

const MockBanner = lazy(() =>
  import('@/mocks/MockBanner').then((m) => ({ default: m.MockBanner })),
);

export function MockBannerWrapper() {
  if (!isMockMode()) return null;

  return (
    <Suspense fallback={null}>
      <MockBanner />
    </Suspense>
  );
}
