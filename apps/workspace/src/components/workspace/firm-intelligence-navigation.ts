import type { FirmIntelligenceFamilyRoute } from '@/lib/product-routes';

export type FirmIntelligenceView = FirmIntelligenceFamilyRoute;

/** Presentation of existing review eligibility; the server enforces authority. */
export function canReviewStandardProposals(roles: string[] = [], workspaceRole?: string) {
  return roles.some((role) => ['owner', 'admin', 'super_admin'].includes(role))
    || ['owner', 'admin'].includes(workspaceRole || '');
}

export const FIRM_INTELLIGENCE_VIEWS: Array<{
  id: FirmIntelligenceView;
  label: string;
}> = [
  { id: 'standards', label: 'Standards' },
  { id: 'precedent', label: 'Precedent' },
  { id: 'performance', label: 'Performance Learning' },
];

export interface FirmIntelligenceHeaderState {
  activeView: FirmIntelligenceView;
  onViewChange: (view: FirmIntelligenceView) => void;
}
