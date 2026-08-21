export type ProductRoute = 'session' | 'deals' | 'vault' | 'firm-intelligence' | 'settings';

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

export type WorkspaceRouteState = {
  route: ProductRoute;
  dealId?: string;
  folderId?: string;
  recordId?: string;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence';
};

function routeSegment(pathname: string, prefix: string): string | undefined {
  const value = pathname.slice(prefix.length).split('/')[0];
  return value ? decodeURIComponent(value) : undefined;
}

export function workspaceRouteState(pathname: string): WorkspaceRouteState {
  if (pathname === '/deals/new') return { route: 'deals', creatingDeal: true };
  if (pathname.startsWith('/deals/')) {
    return { route: 'deals', dealId: routeSegment(pathname, '/deals/') };
  }
  if (pathname.startsWith('/vault/folders/')) {
    return { route: 'vault', folderId: routeSegment(pathname, '/vault/folders/') };
  }
  if (pathname.startsWith('/firm-intelligence/')) {
    return {
      route: 'firm-intelligence',
      recordId: routeSegment(pathname, '/firm-intelligence/'),
    };
  }
  if (pathname === '/deals') return { route: 'deals' };
  if (pathname === '/vault') return { route: 'vault' };
  if (pathname === '/firm-intelligence') return { route: 'firm-intelligence' };
  if (pathname === '/settings/connectors') {
    return { route: 'settings', settingsSection: 'connectors' };
  }
  if (pathname === '/settings/firm-intelligence') {
    return { route: 'settings', settingsSection: 'firm-intelligence' };
  }
  if (pathname === '/settings') return { route: 'settings' };
  return { route: 'session' };
}
