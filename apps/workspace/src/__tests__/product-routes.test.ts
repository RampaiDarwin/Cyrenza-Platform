import { describe, expect, it } from 'vitest';
import {
  dealPath,
  firmIntelligencePath,
  firmIntelligenceRecordPath,
  productPath,
  tabularPath,
  workspaceRouteState,
} from '@/lib/product-routes';

describe('durable product routes', () => {
  it('exposes only the four entries plus contextual Tabular and settings', () => {
    expect(productPath('session')).toBe('/home');
    expect(productPath('deals')).toBe('/deals');
    expect(productPath('vault')).toBe('/vault');
    expect(productPath('firm-intelligence')).toBe('/firm-intelligence');
    expect(tabularPath('table 1')).toBe('/tabular/table%201');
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
