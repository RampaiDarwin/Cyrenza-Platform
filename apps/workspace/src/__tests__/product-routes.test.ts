import { describe, expect, it } from 'vitest';
import {
  dealPath,
  collectionPath,
  conversationPath,
  firmIntelligencePath,
  firmIntelligenceRecordPath,
  productPath,
  tabularPath,
  workspaceRouteState,
} from '@/lib/product-routes';

describe('durable product routes', () => {
  it('keeps Collections as a sidebar label, not a standalone workspace section', () => {
    expect(productPath('session')).toBe('/home');
    expect(productPath('deals')).toBe('/deals');
    expect(workspaceRouteState('/vault')).toEqual({ route: 'session' });
    expect(workspaceRouteState('/deals')).toEqual({ route: 'session' });
    expect(workspaceRouteState('/collections')).toEqual({ route: 'session' });
    expect(productPath('firm-intelligence')).toBe('/firm-intelligence');
    expect(productPath('history')).toBe('/history');
    expect(workspaceRouteState('/history')).toEqual({ route: 'history' });
    expect(tabularPath('table 1')).toBe('/tabular/table%201');
  });

  it('reopens a Collection conversation through its Collection even when Deal context exists', () => {
    expect(conversationPath({ id: 'instruction 1', collection_id: 'collection 1', deal_id: 'deal-1' })).toBe(collectionPath('collection 1', 'instruction 1'));
    expect(conversationPath({ id: 'instruction-1', deal_id: 'legacy-deal' })).toBe('/deals/legacy-deal?conversation=instruction-1');
    expect(conversationPath({ id: 'instruction-1' })).toBe('/home?conversation=instruction-1');
  });

  it('resolves Deal and Tabular context without legacy Work or module routes', () => {
    expect(workspaceRouteState('/deals/deal-1')).toEqual({ route: 'deals', dealId: 'deal-1' });
    expect(workspaceRouteState('/tabular/table-1')).toEqual({ route: 'tabular', tabularId: 'table-1' });
    expect(dealPath('deal 1')).toBe('/deals/deal%201');
  });

  it('preserves governed Firm Intelligence publication routes', () => {
    expect(firmIntelligencePath('standards')).toBe('/firm-intelligence/standards');
    expect(firmIntelligenceRecordPath('precedent', 'record 1')).toBe('/firm-intelligence/precedent/record%201');
  });
});
