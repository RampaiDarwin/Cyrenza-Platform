import { describe, expect, it } from 'vitest';
import {
  dealDecisionPath,
  dealDecisionsPath,
  dealPath,
  dealRoomPath,
  dealWorkListPath,
  dealWorkPath,
  firmIntelligencePath,
  firmIntelligenceRecordPath,
  productPath,
  workspaceRouteState,
} from '@/lib/product-routes';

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
    expect(workspaceRouteState('/deals/new')).toEqual({
      route: 'deals',
      creatingDeal: true,
    });
    expect(workspaceRouteState('/deals/deal-42')).toEqual({
      route: 'deals',
      dealId: 'deal-42',
      dealDestination: 'position',
    });
    expect(workspaceRouteState('/deals/deal-42/work/work-7')).toEqual({
      route: 'deals',
      dealId: 'deal-42',
      dealDestination: 'work',
      professionalWorkId: 'work-7',
    });
    expect(workspaceRouteState('/deals/deal-42/work')).toEqual({
      route: 'deals',
      dealId: 'deal-42',
      dealDestination: 'work',
    });
    expect(workspaceRouteState('/deals/deal-42/room')).toEqual({
      route: 'deals',
      dealId: 'deal-42',
      dealDestination: 'room',
    });
    expect(workspaceRouteState('/deals/deal-42/decisions/package-3')).toEqual({
      route: 'deals',
      dealId: 'deal-42',
      dealDestination: 'decisions',
      decisionPackageId: 'package-3',
    });
    expect(workspaceRouteState('/vault/folders/folder-7')).toEqual({
      route: 'vault',
      folderId: 'folder-7',
    });
    expect(workspaceRouteState('/firm-intelligence/record-3')).toEqual({
      route: 'firm-intelligence',
      recordId: 'record-3',
    });
    expect(workspaceRouteState('/firm-intelligence')).toEqual({
      route: 'firm-intelligence',
      firmIntelligenceFamily: 'standards',
    });
    expect(
      workspaceRouteState('/firm-intelligence/standards/standard-2'),
    ).toEqual({
      route: 'firm-intelligence',
      firmIntelligenceFamily: 'standards',
      firmIntelligenceRecordKind: 'standard',
      recordId: 'standard-2',
    });
    expect(
      workspaceRouteState('/firm-intelligence/precedent/records/precedent-4'),
    ).toEqual({
      route: 'firm-intelligence',
      firmIntelligenceFamily: 'precedent',
      firmIntelligenceRecordKind: 'record',
      recordId: 'precedent-4',
    });
    expect(
      workspaceRouteState('/firm-intelligence/precedent/underwriting/model-4'),
    ).toEqual({
      route: 'firm-intelligence',
      firmIntelligenceFamily: 'precedent',
      firmIntelligenceRecordKind: 'underwriting_precedent',
      recordId: 'model-4',
    });
    expect(
      workspaceRouteState(
        '/firm-intelligence/performance/comparisons/comparison-5',
      ),
    ).toEqual({
      route: 'firm-intelligence',
      firmIntelligenceFamily: 'performance',
      firmIntelligenceRecordKind: 'outcome_comparison',
      recordId: 'comparison-5',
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

  it('builds encoded durable paths without selecting a visual navigation pattern', () => {
    expect(dealPath('deal 42')).toBe('/deals/deal%2042');
    expect(dealWorkPath('deal 42', 'lease/review')).toBe(
      '/deals/deal%2042/work/lease%2Freview',
    );
    expect(dealWorkListPath('deal 42')).toBe('/deals/deal%2042/work');
    expect(dealRoomPath('deal-42')).toBe('/deals/deal-42/room');
    expect(dealDecisionsPath('deal-42')).toBe('/deals/deal-42/decisions');
    expect(dealDecisionPath('deal-42', 'package 3')).toBe(
      '/deals/deal-42/decisions/package%203',
    );
    expect(firmIntelligencePath('standards')).toBe(
      '/firm-intelligence/standards',
    );
    expect(firmIntelligenceRecordPath('standard', 'record 1')).toBe(
      '/firm-intelligence/standards/record%201',
    );
    expect(firmIntelligenceRecordPath('record', 'record 1')).toBe(
      '/firm-intelligence/precedent/records/record%201',
    );
    expect(
      firmIntelligenceRecordPath('underwriting_precedent', 'model 1'),
    ).toBe('/firm-intelligence/precedent/underwriting/model%201');
    expect(
      firmIntelligenceRecordPath('outcome_comparison', 'comparison 1'),
    ).toBe('/firm-intelligence/performance/comparisons/comparison%201');
  });
});
