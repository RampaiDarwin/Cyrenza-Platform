import { describe, expect, it } from 'vitest';
import { productPath, workspaceRouteState } from '@/lib/product-routes';

describe('durable product routes', () => {
  it('maps each user-facing core to a stable URL', () => {
    expect(productPath('session')).toBe('/home');
    expect(productPath('deals')).toBe('/deals');
    expect(productPath('vault')).toBe('/vault');
    expect(productPath('firm-intelligence')).toBe('/firm-intelligence');
    expect(productPath('settings')).toBe('/settings');
  });

  it('derives persistent workspace content from every product URL', () => {
    expect(workspaceRouteState('/home')).toEqual({ route: 'session' });
    expect(workspaceRouteState('/deals')).toEqual({ route: 'deals' });
    expect(workspaceRouteState('/deals/new')).toEqual({ route: 'deals', creatingDeal: true });
    expect(workspaceRouteState('/deals/deal-42')).toEqual({ route: 'deals', dealId: 'deal-42' });
    expect(workspaceRouteState('/vault/folders/folder-7')).toEqual({ route: 'vault', folderId: 'folder-7' });
    expect(workspaceRouteState('/firm-intelligence/record-3')).toEqual({
      route: 'firm-intelligence',
      recordId: 'record-3',
    });
    expect(workspaceRouteState('/settings/connectors')).toEqual({
      route: 'settings',
      settingsSection: 'connectors',
    });
    expect(workspaceRouteState('/settings/firm-intelligence')).toEqual({
      route: 'settings',
      settingsSection: 'firm-intelligence',
    });
  });
});
