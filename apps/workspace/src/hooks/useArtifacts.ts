/**
 * Artifacts React Query Hooks (v4 April 2026)
 *
 * Lightweight hooks over the new [artifactsApi] endpoints:
 *   - `useConversationArtifacts` — listing for the conversation drawer
 *   - `useArtifactPreview`       — thumbnail metadata for list rows
 *   - `useArtifactVersions`      — version history modal
 *   - `useDeleteArtifact`        — soft-delete (30-day trash retention)
 *
 * Other legacy artifact calls still live on the Zustand artifactsStore; this
 * file only exposes the v4 endpoints that are consumed directly by UI
 * components via React Query.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { artifactsApi } from '@/lib/api';
import type {
  ArtifactPreviewResponse,
  ConversationArtifactSummary,
  ArtifactVersion,
  ArtifactRevisionDiff,
} from '@/lib/api/artifacts';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const artifactKeys = {
  all: ['artifacts'] as const,
  conversation: (conversationId: string) =>
    [...artifactKeys.all, 'conversation', conversationId] as const,
  preview: (artifactId: string) => [...artifactKeys.all, 'preview', artifactId] as const,
  versions: (artifactId: string) => [...artifactKeys.all, 'versions', artifactId] as const,
  revisionsDiff: (artifactId: string) =>
    [...artifactKeys.all, 'revisions-diff', artifactId] as const,
};

// =============================================================================
// QUERIES
// =============================================================================

/**
 * List artifacts produced in a specific conversation.
 * Returns an empty array while disabled (no conversation selected).
 */
export function useConversationArtifacts(conversationId: string | null | undefined) {
  const isAuthoritativeConversation = Boolean(
    conversationId && !conversationId.startsWith('temp-'),
  );
  return useQuery({
    queryKey: artifactKeys.conversation(conversationId ?? ''),
    enabled: isAuthoritativeConversation,
    queryFn: (): Promise<ConversationArtifactSummary[]> =>
      artifactsApi.getByConversation(conversationId!),
    staleTime: 30_000,
  });
}

/**
 * Fetch preview metadata for a single artifact (thumbnail / snippet).
 * Callers should pass `enabled: false` when they don't need to fetch.
 */
export function useArtifactPreview(artifactId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: artifactKeys.preview(artifactId ?? ''),
    enabled: enabled && !!artifactId,
    queryFn: (): Promise<ArtifactPreviewResponse> => artifactsApi.getPreview(artifactId!),
    staleTime: 5 * 60_000,
    retry: false,
  });
}

/**
 * List versions for an artifact (history modal).
 */
export function useArtifactVersions(artifactId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: artifactKeys.versions(artifactId ?? ''),
    enabled: enabled && !!artifactId,
    queryFn: (): Promise<ArtifactVersion[]> => artifactsApi.listVersions(artifactId!),
    staleTime: 60_000,
  });
}

/**
 * v4 late-April 2026 (Tranche 12) — per-revision diff across retry iterations.
 * Powers the "View changes" link when `synthesis.version > 1`.
 */
export function useArtifactRevisionsDiff(
  artifactId: string | null | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: artifactKeys.revisionsDiff(artifactId ?? ''),
    enabled: enabled && !!artifactId,
    queryFn: (): Promise<ArtifactRevisionDiff[]> =>
      artifactsApi.getRevisionsDiff(artifactId!),
    staleTime: 60_000,
  });
}

// =============================================================================
// MUTATIONS
// =============================================================================

/**
 * Soft-delete an artifact. Backend moves it to trash with 30-day retention.
 */
export function useDeleteArtifact() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (artifactId: string) => artifactsApi.delete(artifactId),
    onSuccess: () => {
      // Invalidate all artifact lists — we don't know which conversation(s)
      // the artifact belongs to, so invalidate the whole branch.
      queryClient.invalidateQueries({ queryKey: artifactKeys.all });
    },
  });
}
