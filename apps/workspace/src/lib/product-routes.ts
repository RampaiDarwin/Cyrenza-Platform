export type ProductRoute = 'session' | 'history' | 'deals' | 'tabular' | 'vault' | 'firm-intelligence' | 'settings';
export type FirmIntelligenceFamilyRoute = 'standards' | 'precedent' | 'performance';
export type FirmIntelligenceRecordKind = 'standard' | 'precedent' | 'performance';

export const PRODUCT_ROUTE_PATHS: Record<ProductRoute, string> = {
  session: '/home', history: '/history', deals: '/deals', tabular: '/tabular', vault: '/vault',
  'firm-intelligence': '/firm-intelligence', settings: '/settings',
};
export const productPath = (route: ProductRoute) => PRODUCT_ROUTE_PATHS[route];
const encode = (value: string) => encodeURIComponent(value);
export const dealPath = (dealId: string) => `/deals/${encode(dealId)}`;
export const collectionPath = (collectionId: string, conversationId?: string | null) =>
  `/collections/${encode(collectionId)}${conversationId ? `?conversation=${encode(conversationId)}` : ''}`;
export function conversationPath(conversation: { id: string; collection_id?: string | null; deal_id?: string | null }) {
  if (conversation.collection_id) return collectionPath(conversation.collection_id, conversation.id);
  return `${conversation.deal_id ? dealPath(conversation.deal_id) : '/home'}?conversation=${encode(conversation.id)}`;
}
export const tabularPath = (tabularId: string) => `/tabular/${encode(tabularId)}`;
export const firmIntelligencePath = (family: FirmIntelligenceFamilyRoute) => `/firm-intelligence/${family}`;

export function firmIntelligenceRecordPath(kind: FirmIntelligenceRecordKind, recordId: string): string {
  const id = encode(recordId);
  if (kind === 'standard') return `${firmIntelligencePath('standards')}/${id}`;
  if (kind === 'precedent') return `${firmIntelligencePath('precedent')}/${id}`;
  return `${firmIntelligencePath('performance')}/${id}`;
}

export type WorkspaceRouteState = {
  route: ProductRoute;
  dealId?: string;
  collectionId?: string;
  tabularId?: string;
  folderId?: string;
  recordId?: string;
  firmIntelligenceFamily?: FirmIntelligenceFamilyRoute;
  firmIntelligenceRecordKind?: FirmIntelligenceRecordKind;
  creatingDeal?: boolean;
  settingsSection?: 'connectors' | 'firm-intelligence' | 'people';
};

const segments = (path: string) => path.split('/').filter(Boolean).map(decodeURIComponent);
export function workspaceRouteState(pathname: string): WorkspaceRouteState {
  if (pathname === '/deals/new') return { route: 'deals', creatingDeal: true };
  const parts = segments(pathname);
  if (parts[0] === 'collections' && parts[1]) return { route: 'session', collectionId: parts[1] };
  if (parts[0] === 'collections') return { route: 'session' };
  if (parts[0] === 'history') return { route: 'history' };
  if (parts[0] === 'tabular' && parts[1]) return { route: 'tabular', tabularId: parts[1] };
  if (parts[0] === 'deals' && parts[1]) return { route: 'deals', dealId: parts[1] };
  if (parts[0] === 'vault') return { route: 'session' };
  if (parts[0] === 'firm-intelligence') {
    const family = (['standards', 'precedent', 'performance'].includes(parts[1]) ? parts[1] : 'standards') as FirmIntelligenceFamilyRoute;
    if (family === 'standards' && parts[2]) return { route: 'firm-intelligence', firmIntelligenceFamily: family, firmIntelligenceRecordKind: 'standard', recordId: parts[2] };
    if (family === 'precedent' && parts[2]) return { route: 'firm-intelligence', firmIntelligenceFamily: family, firmIntelligenceRecordKind: 'precedent', recordId: parts[2] };
    if (family === 'performance' && parts[2]) return { route: 'firm-intelligence', firmIntelligenceFamily: family, firmIntelligenceRecordKind: 'performance', recordId: parts[2] };
    return { route: 'firm-intelligence', firmIntelligenceFamily: family };
  }
  if (parts[0] === 'settings') return { route: 'settings', settingsSection: ['connectors', 'connections'].includes(parts[1]) ? 'connectors' : parts[1] === 'firm-intelligence' ? 'firm-intelligence' : parts[1] === 'people' ? 'people' : undefined };
  if (parts[0] === 'deals') return { route: 'session' };
  return { route: 'session' };
}
