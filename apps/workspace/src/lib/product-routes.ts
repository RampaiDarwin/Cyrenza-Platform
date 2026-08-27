export type ProductRoute =
  | 'session'
  | 'deals'
  | 'vault'
  | 'firm-intelligence'
  | 'settings';

export type DealDestination = 'position' | 'work' | 'room' | 'decisions';
export type FirmIntelligenceFamilyRoute =
  | 'standards'
  | 'precedent'
  | 'performance';
export type FirmIntelligenceRecordKind =
  | 'standard'
  | 'record'
  | 'underwriting_precedent'
  | 'outcome_comparison';

export const PRODUCT_ROUTE_PATHS: Record<ProductRoute, string> = {
  session: '/home',
  deals: '/deals',
  vault: '/vault',
  'firm-intelligence': '/firm-intelligence',
  settings: '/settings',
};

export function productPath(route: ProductRoute): string {
  return PRODUCT_ROUTE_PATHS[route];
}

function encodeSegment(value: string): string {
  return encodeURIComponent(value);
}

export function dealPath(dealId: string): string {
  return `/deals/${encodeSegment(dealId)}`;
}

export function dealWorkPath(
  dealId: string,
  professionalWorkId: string,
): string {
  return `${dealPath(dealId)}/work/${encodeSegment(professionalWorkId)}`;
}

export function dealWorkListPath(dealId: string): string {
  return `${dealPath(dealId)}/work`;
}

export function dealRoomPath(dealId: string): string {
  return `${dealPath(dealId)}/room`;
}

export function dealDecisionsPath(dealId: string): string {
  return `${dealPath(dealId)}/decisions`;
}

export function dealDecisionPath(
  dealId: string,
  decisionPackageId: string,
): string {
  return `${dealDecisionsPath(dealId)}/${encodeSegment(decisionPackageId)}`;
}

export function firmIntelligencePath(
  family: FirmIntelligenceFamilyRoute,
): string {
  return `/firm-intelligence/${family}`;
}

export function firmIntelligenceRecordPath(
  kind: FirmIntelligenceRecordKind,
  recordId: string,
): string {
  const encodedId = encodeSegment(recordId);
  switch (kind) {
    case 'standard':
      return `${firmIntelligencePath('standards')}/${encodedId}`;
    case 'record':
      return `${firmIntelligencePath('precedent')}/records/${encodedId}`;
    case 'underwriting_precedent':
      return `${firmIntelligencePath('precedent')}/underwriting/${encodedId}`;
    case 'outcome_comparison':
      return `${firmIntelligencePath('performance')}/comparisons/${encodedId}`;
  }
}

export type WorkspaceRouteState = {
  route: ProductRoute;
  dealId?: string;
  dealDestination?: DealDestination;
  professionalWorkId?: string;
  decisionPackageId?: string;
  folderId?: string;
  recordId?: string;
  firmIntelligenceFamily?: FirmIntelligenceFamilyRoute;
  firmIntelligenceRecordKind?: FirmIntelligenceRecordKind;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence';
};

function pathSegments(pathname: string): string[] {
  return pathname
    .split('/')
    .filter(Boolean)
    .map((segment) => decodeURIComponent(segment));
}

export function workspaceRouteState(pathname: string): WorkspaceRouteState {
  if (pathname === '/deals/new') return { route: 'deals', creatingDeal: true };

  const segments = pathSegments(pathname);
  if (segments[0] === 'deals' && segments[1]) {
    const dealId = segments[1];
    if (segments[2] === 'work') {
      return {
        route: 'deals',
        dealId,
        dealDestination: 'work',
        ...(segments[3] ? { professionalWorkId: segments[3] } : {}),
      };
    }
    if (segments[2] === 'room' && segments.length === 3) {
      return { route: 'deals', dealId, dealDestination: 'room' };
    }
    if (segments[2] === 'decisions') {
      return {
        route: 'deals',
        dealId,
        dealDestination: 'decisions',
        ...(segments[3] ? { decisionPackageId: segments[3] } : {}),
      };
    }
    return { route: 'deals', dealId, dealDestination: 'position' };
  }

  if (segments[0] === 'vault' && segments[1] === 'folders' && segments[2]) {
    return { route: 'vault', folderId: segments[2] };
  }

  if (segments[0] === 'firm-intelligence') {
    const family = segments[1];
    if (
      family === 'standards' ||
      family === 'precedent' ||
      family === 'performance'
    ) {
      if (family === 'standards' && segments[2]) {
        return {
          route: 'firm-intelligence',
          firmIntelligenceFamily: family,
          firmIntelligenceRecordKind: 'standard',
          recordId: segments[2],
        };
      }
      if (family === 'precedent' && segments[2] === 'records' && segments[3]) {
        return {
          route: 'firm-intelligence',
          firmIntelligenceFamily: family,
          firmIntelligenceRecordKind: 'record',
          recordId: segments[3],
        };
      }
      if (
        family === 'precedent' &&
        segments[2] === 'underwriting' &&
        segments[3]
      ) {
        return {
          route: 'firm-intelligence',
          firmIntelligenceFamily: family,
          firmIntelligenceRecordKind: 'underwriting_precedent',
          recordId: segments[3],
        };
      }
      if (
        family === 'performance' &&
        segments[2] === 'comparisons' &&
        segments[3]
      ) {
        return {
          route: 'firm-intelligence',
          firmIntelligenceFamily: family,
          firmIntelligenceRecordKind: 'outcome_comparison',
          recordId: segments[3],
        };
      }
      return {
        route: 'firm-intelligence',
        firmIntelligenceFamily: family,
      };
    }
    if (segments[1]) {
      // Compatibility for existing durable record links while the visual
      // Firm Intelligence composition remains on hold.
      return { route: 'firm-intelligence', recordId: segments[1] };
    }
    return {
      route: 'firm-intelligence',
      firmIntelligenceFamily: 'standards',
    };
  }

  if (pathname === '/deals') return { route: 'deals' };
  if (pathname === '/vault') return { route: 'vault' };
  if (pathname === '/settings/connectors') {
    return { route: 'settings', settingsSection: 'connectors' };
  }
  if (pathname === '/settings/firm-intelligence') {
    return { route: 'settings', settingsSection: 'firm-intelligence' };
  }
  if (pathname === '/settings') return { route: 'settings' };
  return { route: 'session' };
}
