'use client';

import { createContext, type ReactNode, useContext } from 'react';

import type { WorkspaceRouteState } from '@/lib/product-routes';

const ExperienceRouteContext = createContext<WorkspaceRouteState>({
  route: 'session',
});

export function ExperienceRouteProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: WorkspaceRouteState;
}) {
  return (
    <ExperienceRouteContext.Provider value={value}>
      {children}
    </ExperienceRouteContext.Provider>
  );
}

export function useExperienceRoute(): WorkspaceRouteState {
  return useContext(ExperienceRouteContext);
}
