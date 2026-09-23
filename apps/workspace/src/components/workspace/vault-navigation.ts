export const VAULT_PRIMARY_VIEWS = [
  { id: 'browse', label: 'All evidence' },
  { id: 'needs_attention', label: 'Needs attention' },
  { id: 'needs_review', label: 'Needs review' },
  { id: 'recently_added', label: 'Recently added' },
  { id: 'unassigned', label: 'Unassigned' },
] as const;

export type VaultView = (typeof VAULT_PRIMARY_VIEWS)[number]['id'] | 'trash';

export interface VaultHeaderState {
  activeView: VaultView;
  onViewChange: (view: VaultView) => void;
}
