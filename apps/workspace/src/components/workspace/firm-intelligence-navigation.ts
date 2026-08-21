import type { FirmIntelligenceFamily } from '@/lib/api/cre';

export type FirmIntelligenceView = 'all' | FirmIntelligenceFamily;

export const FIRM_INTELLIGENCE_VIEWS: Array<{
  id: FirmIntelligenceView;
  label: string;
}> = [
  { id: 'all', label: 'All' },
  { id: 'firm_playbook', label: 'Firm Playbook' },
  { id: 'precedents', label: 'Precedents' },
  { id: 'outcomes', label: 'Outcomes' },
];

export interface FirmIntelligenceHeaderState {
  activeView: FirmIntelligenceView;
  onViewChange: (view: FirmIntelligenceView) => void;
}
