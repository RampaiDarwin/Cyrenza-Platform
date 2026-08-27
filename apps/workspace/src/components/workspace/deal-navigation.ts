import {
  dealDecisionsPath,
  dealPath,
  dealRoomPath,
  dealWorkListPath,
  type DealDestination,
} from '@/lib/product-routes';

export const DEAL_DESTINATIONS: Array<{
  id: DealDestination;
  label: string;
}> = [
  { id: 'position', label: 'Position' },
  { id: 'work', label: 'Work' },
  { id: 'room', label: 'Deal Room' },
  { id: 'decisions', label: 'Decisions' },
] as const;

export const DEAL_LIST_VIEWS = [
  { id: 'active', label: 'Active' },
  { id: 'needs_attention', label: 'Needs my attention' },
  { id: 'completed', label: 'Completed' },
  { id: 'archived', label: 'Archived' },
] as const;

export type DealListView = (typeof DEAL_LIST_VIEWS)[number]['id'];

export interface DealListHeaderState {
  activeView: DealListView | null;
  onViewChange: (view: DealListView) => void;
}

export function dealDestinationPath(
  dealId: string,
  destination: DealDestination,
): string {
  switch (destination) {
    case 'position':
      return dealPath(dealId);
    case 'work':
      return dealWorkListPath(dealId);
    case 'room':
      return dealRoomPath(dealId);
    case 'decisions':
      return dealDecisionsPath(dealId);
  }
}

export interface DealRoomWorkArea {
  id: string;
  label: string;
}

export interface DealRoomHeaderState {
  workAreas: DealRoomWorkArea[];
  activeWorkArea: string;
  onWorkAreaChange: (workArea: string) => void;
}
