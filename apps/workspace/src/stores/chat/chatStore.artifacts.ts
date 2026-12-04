/**
 * Artifacts slice — extracted from chatStore.ts 2026-05-10 (Tier 2C
 * proof-of-concept).
 *
 * Pattern: a factory function that takes Zustand's `set` and `get`
 * (typed against the full ChatStore) plus the small set of external
 * helpers (eventBus emitter, streamingBatcher) that the artifact
 * actions need. Returns the artifact-related action subset of
 * ChatActions.
 *
 * Why not a `StateCreator<ChatStore, [], [], ArtifactActions>` slice?
 * Because the artifact actions depend on the eventBus emit helper
 * (`_emitOpenDocPanel`) and the `streamingBatcher` instance — both
 * of which live in chatStore.ts at module scope. Passing those in
 * as factory parameters is more explicit and avoids tight coupling
 * to Zustand's slice composition typing (which is finicky when
 * mixing devtools middleware).
 *
 * The trade-off: this file is callable from chatStore.ts but not a
 * standalone Zustand slice. That's fine — the goal is cognitive-load
 * reduction (artifact logic in its own file), not lib-purity.
 */

import type { StoreApi } from 'zustand';
import type { ChatStore, StreamingArtifact } from './types';

type ChatSet = StoreApi<ChatStore>['setState'];
type ChatGet = StoreApi<ChatStore>['getState'];

interface SliceDeps {
  emitOpenDocPanel: (args: {
    artifact_id: string;
    type: string;
    title: string;
    content: string;
    format: string;
  }) => void;
  streamingBatcher: {
    artifact: (artifactId: string, content: string) => void;
  };
}

export interface ArtifactsSlice {
  startArtifactStream: ChatStore['startArtifactStream'];
  appendArtifactChunk: ChatStore['appendArtifactChunk'];
  completeArtifact: ChatStore['completeArtifact'];
  updateArtifactMetadata: ChatStore['updateArtifactMetadata'];
  addArtifact: ChatStore['addArtifact'];
  handleArtifactError: (artifactId: string, errorMessage: string) => void;
}

export function createArtifactsSlice(
  set: ChatSet,
  get: ChatGet,
  deps: SliceDeps,
): ArtifactsSlice {
  return {
    // Artifact streaming: start a new streaming artifact
    startArtifactStream: (artifactId, type, title, format) => {
      const newArtifact: StreamingArtifact = {
        artifact_id: artifactId,
        type,
        title,
        content: '',
        format,
        isStreaming: true,
      };
      set((state) => ({
        streaming: {
          ...state.streaming,
          artifacts: [...state.streaming.artifacts, newArtifact],
        },
      }));
      // Open DocPanel immediately so user sees content stream in
      deps.emitOpenDocPanel({
        artifact_id: artifactId, type, title, content: '', format,
      });
    },

    // Artifact streaming: append content chunk
    appendArtifactChunk: (artifactId, content) => {
      // Defensive: if artifact_start was missed, create a placeholder
      const exists = get().streaming.artifacts.some(
        (a) => a.artifact_id === artifactId,
      );
      if (!exists) {
        get().startArtifactStream(artifactId, 'document', 'Loading...', 'markdown');
      }
      deps.streamingBatcher.artifact(artifactId, content);
    },

    // Artifact streaming: mark complete with download URL
    completeArtifact: (artifactId, downloadUrl, sizeBytes, format) => {
      set((state) => {
        const artifacts = state.streaming.artifacts.map((a) => {
          if (a.artifact_id !== artifactId) return a;
          const isFallback = format === 'markdown' && a.format !== 'markdown';
          return {
            ...a,
            isStreaming: false,
            download_url: downloadUrl,
            size_bytes: sizeBytes,
            ...(format ? { format } : {}),
            ...(isFallback ? { fallback: true } : {}),
          };
        });
        return { streaming: { ...state.streaming, artifacts } };
      });

      // Final update to DocPanel with download URL
      const artifact = get().streaming.artifacts.find(
        (a) => a.artifact_id === artifactId,
      );
      if (artifact) {
        deps.emitOpenDocPanel({
          artifact_id: artifactId,
          type: artifact.type,
          title: artifact.title,
          content: artifact.content,
          format: artifact.format,
        });
      }
    },

    updateArtifactMetadata: (artifactId, updates) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          artifacts: state.streaming.artifacts.map((a) =>
            a.artifact_id === artifactId ? { ...a, ...updates } : a,
          ),
        },
      }));
    },

    // Legacy: complete artifact in single event
    addArtifact: (artifact) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          artifacts: [...state.streaming.artifacts.filter((item) => item.artifact_id !== artifact.artifact_id), artifact],
        },
      }));
      // Auto-open DocPanel when artifact streams in
      deps.emitOpenDocPanel({
        artifact_id: artifact.artifact_id,
        type: artifact.type,
        title: artifact.title,
        content: artifact.content,
        format: artifact.format,
      });
    },

    // Artifact error: artifact generation failed
    handleArtifactError: (artifactId, errorMessage) => {
      set((state) => ({
        streaming: {
          ...state.streaming,
          artifacts: state.streaming.artifacts.map((a) =>
            a.artifact_id === artifactId ? { ...a, isStreaming: false } : a,
          ),
        },
      }));
      if (process.env.NODE_ENV === 'development') {
        console.warn(`[ChatStore] Artifact ${artifactId} failed: ${errorMessage}`);
      }
    },
  };
}
