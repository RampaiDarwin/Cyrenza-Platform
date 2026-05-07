/**
 * Cyrenza Artifacts Store
 *
 * Manages AI-generated outputs and documents.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { artifactsApi } from '@/lib/api';
import type {
  ArtifactMetadata as ApiArtifactMetadata,
  ConversationArtifactSummary as ApiConversationArtifactSummary,
} from '@/lib/api/artifacts';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  ArtifactsStore,
  ArtifactsState,
  Artifact,
  ArtifactType,
  CreateArtifactRequest,
  UpdateArtifactRequest,
  ExportArtifactRequest,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: ArtifactsState = {
  artifacts: new Map(),
  artifactsByType: new Map(),
  artifactsByConversation: new Map(),
  versions: new Map(),
  selectedArtifactId: null,
  isLoading: false,
  isSaving: false,
  isExporting: false,
  error: null,
  hasMoreArtifacts: true,
  artifactsCursor: null,
};

// =============================================================================
// HELPERS
// =============================================================================

// Map format from API to store format
function mapFormat(format: string): 'markdown' | 'html' | 'json' | 'plain' | 'code' {
  switch (format) {
    case 'markdown':
    case 'html':
    case 'json':
      return format;
    default:
      return 'plain';
  }
}

// Map legacy API Artifact shape (from the stubbed list endpoint) to store Artifact
function mapApiArtifact(apiArtifact: {
  id: string;
  title: string;
  type: string;
  content: string;
  format: string;
  agent_id?: string;
  conversation_id?: string;
  source_ids?: string[];
  metadata?: Record<string, unknown>;
  created_at: string;
  size_bytes?: number;
}): Artifact {
  return {
    artifact_id: apiArtifact.id,
    conversation_id: apiArtifact.conversation_id,
    agent_id: apiArtifact.agent_id,
    name: apiArtifact.title,
    type: apiArtifact.type as ArtifactType,
    status: 'ready',
    content: apiArtifact.content,
    content_format: mapFormat(apiArtifact.format),
    created_at: apiArtifact.created_at,
    updated_at: apiArtifact.created_at,
    metadata: apiArtifact.metadata,
  };
}

// Map v4 ArtifactMetadata (from GET /artifacts/{id}) to store Artifact.
// Content is NOT inline in v4 — fetch via artifactsApi.getViewBlob() when needed.
function mapV4ArtifactMetadata(meta: ApiArtifactMetadata): Artifact {
  return {
    artifact_id: meta.artifact_id,
    workspace_id: meta.workspace_id,
    name: meta.name,
    type: meta.artifact_type as ArtifactType,
    status: 'ready',
    content: '',
    content_format: 'plain',
    created_at: meta.created_at,
    updated_at: meta.updated_at,
    metadata: {
      tags: meta.tags,
      custom_fields: meta.metadata as Record<string, string> | undefined,
    },
  };
}

// Map v4 ConversationArtifactSummary (from GET /conversations/{id}/artifacts) to store Artifact.
function mapV4ConversationArtifact(
  summary: ApiConversationArtifactSummary,
  conversationId: string,
): Artifact {
  return {
    artifact_id: summary.artifact_id,
    conversation_id: conversationId,
    name: summary.title,
    type: 'document',
    status: 'ready',
    content: '',
    content_format: mapFormat(summary.format),
    created_at: summary.created_at || new Date().toISOString(),
    updated_at: summary.created_at || new Date().toISOString(),
  };
}

function groupByType(artifacts: Artifact[]): Map<ArtifactType, Artifact[]> {
  const grouped = new Map<ArtifactType, Artifact[]>();

  artifacts.forEach((artifact) => {
    const existing = grouped.get(artifact.type) || [];
    existing.push(artifact);
    grouped.set(artifact.type, existing);
  });

  return grouped;
}

function groupByConversation(artifacts: Artifact[]): Map<string, Artifact[]> {
  const grouped = new Map<string, Artifact[]>();

  artifacts.forEach((artifact) => {
    if (artifact.conversation_id) {
      const existing = grouped.get(artifact.conversation_id) || [];
      existing.push(artifact);
      grouped.set(artifact.conversation_id, existing);
    }
  });

  return grouped;
}

// =============================================================================
// STORE
// =============================================================================

export const useArtifactsStore = create<ArtifactsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // FETCH ACTIONS
      // =====================================================================

      fetchArtifacts: async (limit = 20) => {
        set({ isLoading: true, error: null });

        try {
          const response = await artifactsApi.list(undefined, undefined, 1, limit);

          const artifacts = new Map<string, Artifact>();
          const artifactsList: Artifact[] = [];

          response.items.forEach((apiArtifact) => {
            const artifact = mapApiArtifact(apiArtifact);
            artifacts.set(artifact.artifact_id, artifact);
            artifactsList.push(artifact);
          });

          set({
            artifacts,
            artifactsByType: groupByType(artifactsList),
            artifactsByConversation: groupByConversation(artifactsList),
            isLoading: false,
            hasMoreArtifacts: response.has_more || false,
            artifactsCursor: null,
          });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch artifacts - server may be unavailable:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
          // Don't throw - gracefully handle missing server
        }
      },

      fetchMoreArtifacts: async () => {
        const { hasMoreArtifacts, isLoading, artifacts } = get();
        if (!hasMoreArtifacts || isLoading) return;

        set({ isLoading: true });

        try {
          const currentPage = Math.ceil(artifacts.size / 20) + 1;
          const response = await artifactsApi.list(
            undefined,
            undefined,
            currentPage,
            20
          );

          const newArtifacts = new Map(artifacts);
          const allArtifacts: Artifact[] = [];

          response.items.forEach((apiArtifact) => {
            const artifact = mapApiArtifact(apiArtifact);
            newArtifacts.set(artifact.artifact_id, artifact);
          });

          newArtifacts.forEach((artifact) => allArtifacts.push(artifact));

          set({
            artifacts: newArtifacts,
            artifactsByType: groupByType(allArtifacts),
            artifactsByConversation: groupByConversation(allArtifacts),
            isLoading: false,
            hasMoreArtifacts: response.has_more || false,
            artifactsCursor: null,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      fetchArtifact: async (artifactId: string) => {
        const { artifacts } = get();

        // Return cached if available
        const cached = artifacts.get(artifactId);
        if (cached && cached.status === 'ready') return cached;

        set({ isLoading: true });

        try {
          const apiArtifact = await artifactsApi.get(artifactId);
          const artifact = mapV4ArtifactMetadata(apiArtifact);

          const newArtifacts = new Map(artifacts);
          newArtifacts.set(artifactId, artifact);

          set({ artifacts: newArtifacts, isLoading: false });
          return artifact;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchArtifactsByConversation: async (conversationId: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await artifactsApi.getByConversation(conversationId);

          const { artifacts, artifactsByConversation } = get();
          const newArtifacts = new Map(artifacts);
          const conversationArtifacts: Artifact[] = [];

          response.forEach((apiArtifact) => {
            const artifact = mapV4ConversationArtifact(apiArtifact, conversationId);
            newArtifacts.set(artifact.artifact_id, artifact);
            conversationArtifacts.push(artifact);
          });

          const newByConversation = new Map(artifactsByConversation);
          newByConversation.set(conversationId, conversationArtifacts);

          set({
            artifacts: newArtifacts,
            artifactsByConversation: newByConversation,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchVersions: async (_artifactId: string) => {
        // Note: Versions API not available - return empty array
        return [];
      },

      // =====================================================================
      // CRUD ACTIONS
      // =====================================================================

      createArtifact: async (_request: CreateArtifactRequest) => {
        // Note: Create artifact API not available - artifacts are created by agents
        throw new Error('Artifacts can only be created by AI agents');
      },

      updateArtifact: async (artifactId: string, request: UpdateArtifactRequest) => {
        const { artifacts } = get();
        const artifact = artifacts.get(artifactId);
        if (!artifact) return;

        // Note: Update artifact API not available - local update only
        const updatedArtifact: Artifact = {
          ...artifact,
          ...request,
          updated_at: new Date().toISOString(),
        };

        const newArtifacts = new Map(artifacts);
        newArtifacts.set(artifactId, updatedArtifact);

        const allArtifacts = Array.from(newArtifacts.values());

        set({
          artifacts: newArtifacts,
          artifactsByType: groupByType(allArtifacts),
          artifactsByConversation: groupByConversation(allArtifacts),
        });
      },

      deleteArtifact: async (artifactId: string) => {
        const { artifacts, selectedArtifactId } = get();

        // Optimistic delete
        const newArtifacts = new Map(artifacts);
        newArtifacts.delete(artifactId);

        const allArtifacts = Array.from(newArtifacts.values());

        set({
          artifacts: newArtifacts,
          artifactsByType: groupByType(allArtifacts),
          artifactsByConversation: groupByConversation(allArtifacts),
          selectedArtifactId: selectedArtifactId === artifactId ? null : selectedArtifactId,
        });

        try {
          await artifactsApi.delete(artifactId);
          eventBus.emit('artifact:deleted', { artifactId });
        } catch (error) {
          // Rollback
          set({
            artifacts,
            artifactsByType: groupByType(Array.from(artifacts.values())),
            artifactsByConversation: groupByConversation(Array.from(artifacts.values())),
            selectedArtifactId,
          });
          if (!isSilentError(error)) throw error;
        }
      },

      archiveArtifact: async (artifactId: string) => {
        const { artifacts } = get();
        const artifact = artifacts.get(artifactId);
        if (!artifact) return;

        // Note: Archive API not available - local update only
        const updatedArtifact = { ...artifact, status: 'archived' as const };
        const newArtifacts = new Map(artifacts);
        newArtifacts.set(artifactId, updatedArtifact);

        set({ artifacts: newArtifacts });
      },

      restoreVersion: async (_artifactId: string, _versionId: string) => {
        // Note: Version restore API not available
        throw new Error('Version restore not available');
      },

      // =====================================================================
      // EXPORT ACTIONS
      // =====================================================================

      exportArtifact: async (artifactId: string, request: ExportArtifactRequest) => {
        set({ isExporting: true, error: null });

        try {
          const response = await artifactsApi.export(artifactId, request.format);

          // Create download link
          const blob = new Blob([response]);
          const url = window.URL.createObjectURL(blob);
          const artifact = get().artifacts.get(artifactId);

          const link = document.createElement('a');
          link.href = url;
          link.download = `${artifact?.name || 'artifact'}.${request.format}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);

          set({ isExporting: false });
        } catch (error) {
          set({ isExporting: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      copyToClipboard: async (artifactId: string) => {
        const artifact = get().artifacts.get(artifactId);
        if (!artifact) return;

        try {
          await navigator.clipboard.writeText(artifact.content);
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // SELECTION ACTIONS
      // =====================================================================

      selectArtifact: (artifactId: string | null) => {
        set({ selectedArtifactId: artifactId });

        if (artifactId) {
          const { artifacts } = get();
          if (!artifacts.has(artifactId)) {
            get().fetchArtifact(artifactId);
          }
        }
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'ArtifactsStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectArtifactsList = (state: ArtifactsStore) =>
  Array.from(state.artifacts.values());

export const selectReadyArtifacts = (state: ArtifactsStore) =>
  Array.from(state.artifacts.values()).filter((a) => a.status === 'ready');

export const selectSelectedArtifact = (state: ArtifactsStore) => {
  if (!state.selectedArtifactId) return null;
  return state.artifacts.get(state.selectedArtifactId) || null;
};

export const selectArtifactsByType = (type: ArtifactType) => (state: ArtifactsStore) =>
  state.artifactsByType.get(type) || [];

export const selectArtifactsByConversation = (conversationId: string) => (state: ArtifactsStore) =>
  state.artifactsByConversation.get(conversationId) || [];

export const selectRecentArtifacts = (limit = 10) => (state: ArtifactsStore) =>
  Array.from(state.artifacts.values())
    .filter((a) => a.status === 'ready')
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);

export const selectArtifactVersions = (artifactId: string) => (state: ArtifactsStore) =>
  state.versions.get(artifactId) || [];

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useArtifactsStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useArtifactsStore.getState().reset();
});
