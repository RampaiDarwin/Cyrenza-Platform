/**
 * Artifacts — renders the artifact list below an assistant message.
 * Three render branches per item:
 *   1. Download-ready (`download_url` present, not streaming) →
 *      <ArtifactDownloadCard /> with full metadata + review banner.
 *   2. Streaming (synthesis in flight) → <ArtifactSynthesisPlaceholder />
 *      so the chat has a visible anchor during the 30–90s synthesis
 *      window (the earlier `null` render produced the silent-30s UX
 *      gap fixed 2026-05-09).
 *   3. Non-downloadable (rare; tool returned without a URL) →
 *      <ArtifactDownloadCard /> with no download_url.
 *
 * Source-of-truth for the resolved artifact list lives upstream;
 * this component does not branch on live-vs-persisted.
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D #4).
 */

import React from 'react';
import { ArtifactDownloadCard } from '@/components/ui/chat/artifact-download-card';
import { ArtifactSynthesisPlaceholder } from '@/components/ui/chat/artifact-synthesis-placeholder';
import type { StreamingArtifact } from '@/stores/chat/types';
import type { ArtifactSynthesis } from '@/lib/api/types';

// The persisted artifact shape (`msg.metadata.artifacts[i]`) and the
// streaming shape (`StreamingArtifact`) share the rendering-relevant
// fields but differ in extras. Render code reads only the common
// subset; we accept the union here.
export interface ResolvedArtifact {
  artifact_id: string;
  type: string;
  title?: string;
  format?: string;
  download_url?: string;
  isStreaming?: boolean;
  size_bytes?: number;
  material_state?: 'conversation_working_material' | 'authoritative_deal_work';
  synthesis?: ArtifactSynthesis;
}

export interface ArtifactsProps {
  artifacts: ResolvedArtifact[];
}

export const Artifacts = React.memo(function Artifacts({
  artifacts,
}: ArtifactsProps) {
  if (!artifacts || artifacts.length === 0) return null;
  return (
    <div className="space-y-1.5">
      {artifacts.map((artifact, idx) => {
        const downloadUrl =
          (artifact as StreamingArtifact).download_url || artifact.download_url;
        const synthesis =
          (artifact as StreamingArtifact).synthesis ?? artifact.synthesis;

        // Branch 1 — download-ready
        if (downloadUrl && !(artifact as StreamingArtifact).isStreaming) {
          return (
            <ArtifactDownloadCard
              key={`artifact-dl-${artifact.artifact_id}-${idx}`}
              artifact_id={artifact.artifact_id}
              title={artifact.title || artifact.type}
              format={artifact.format || 'markdown'}
              download_url={downloadUrl}
              size_bytes={
                (artifact as StreamingArtifact).size_bytes ?? artifact.size_bytes
              }
              material_state={artifact.material_state}
              synthesis={synthesis}
            />
          );
        }
        // Branch 2 — streaming placeholder
        if ((artifact as StreamingArtifact).isStreaming) {
          return (
            <ArtifactSynthesisPlaceholder
              key={`artifact-syn-${artifact.artifact_id}-${idx}`}
              title={artifact.title || artifact.type}
              format={artifact.format || 'markdown'}
              artifactType={artifact.type}
            />
          );
        }
        // Branch 3 — non-downloadable fallback
        return (
          <ArtifactDownloadCard
            key={`artifact-nd-${artifact.artifact_id}-${idx}`}
            artifact_id={artifact.artifact_id}
            title={artifact.title || artifact.type}
            format={artifact.format || 'markdown'}
            material_state={artifact.material_state}
            synthesis={synthesis}
          />
        );
      })}
    </div>
  );
});
