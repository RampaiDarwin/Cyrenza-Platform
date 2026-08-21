import { useAuthStore } from '@/stores/auth/authStore';

/** Read the one authoritative active workspace without duplicating its state. */
export function getActiveWorkspaceId(): string | null {
  return useAuthStore.getState().currentWorkspaceId;
}
