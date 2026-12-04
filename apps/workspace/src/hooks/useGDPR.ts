/**
 * GDPR React Query Hooks (v4 April 2026)
 *
 * Self-service account deletion + data portability. Backed by the
 * `/users/me/*` endpoints on `usersApi`.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/lib/api/users';
import type { DeletionStatusResponse } from '@/lib/api/users';

export const gdprKeys = {
  all: ['gdpr'] as const,
  deletionStatus: () => [...gdprKeys.all, 'deletion-status'] as const,
};

/**
 * Poll-free deletion status. Refetches on window focus so a user returning
 * to the tab sees an up-to-date status without manual reload.
 */
export function useDeletionStatus() {
  return useQuery({
    queryKey: gdprKeys.deletionStatus(),
    queryFn: (): Promise<DeletionStatusResponse> => usersApi.getDeletionStatus(),
    refetchOnWindowFocus: true,
    staleTime: 60_000,
  });
}

/**
 * Schedule the current account for deletion (~30 days out).
 */
export function useRequestDeletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => usersApi.requestDeletion(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gdprKeys.deletionStatus() });
    },
  });
}

/**
 * Cancel a pending deletion request.
 */
export function useCancelDeletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => usersApi.cancelDeletion(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: gdprKeys.deletionStatus() });
    },
  });
}

/**
 * Download a ZIP of all user data (GDPR right to data portability).
 * Triggers a download via a temporary <a> element, mirroring the
 * Uses the same authenticated blob-download pattern as other exported work products.
 */
export function useExportData() {
  return useMutation({
    mutationFn: async () => {
      const blob = await usersApi.exportData();
      const filename = `cyrenza-export-${new Date().toISOString().split('T')[0]}.zip`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return blob;
    },
  });
}
