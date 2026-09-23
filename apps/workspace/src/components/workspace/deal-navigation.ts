export type DealListView = 'active' | 'needs_attention' | 'completed' | 'archived';

export interface DealListHeaderState {
  activeView: DealListView | null;
  onViewChange: (view: DealListView) => void;
}

export const DEAL_LIST_VIEWS: Array<{ id: DealListView; label: string }> = [
  { id: 'active', label: 'Active' },
  { id: 'needs_attention', label: 'Needs attention' },
  { id: 'completed', label: 'Completed' },
  { id: 'archived', label: 'Archived' },
];
