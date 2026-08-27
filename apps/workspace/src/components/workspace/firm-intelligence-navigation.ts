import type { FirmIntelligenceFamilyRoute } from '@/lib/product-routes';

export type FirmIntelligenceView = FirmIntelligenceFamilyRoute;

export const FIRM_INTELLIGENCE_VIEWS: Array<{
  id: FirmIntelligenceView;
  label: string;
}> = [
  { id: 'standards', label: 'Standards' },
  { id: 'precedent', label: 'Deal Precedent' },
  { id: 'performance', label: 'Performance Learning' },
];

export interface FirmIntelligenceHeaderState {
  activeView: FirmIntelligenceView;
  onViewChange: (view: FirmIntelligenceView) => void;
}
