/** Saved public document results. Historical synthesis/actions never become UI. */

import React from 'react';
import { ArtifactDownloadCard } from '@/components/ui/chat/artifact-download-card';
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
  actions?: Array<'save_to_vault' | 'connect_to_deal'>;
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
            />
          );
        }
        // Private synthesis is not a second speaking voice. Only ready results appear.
        if (artifact.isStreaming) return null;
        // Branch 3 — non-downloadable fallback
        return (
          <ArtifactDownloadCard
            key={`artifact-nd-${artifact.artifact_id}-${idx}`}
            artifact_id={artifact.artifact_id}
            title={artifact.title || artifact.type}
            format={artifact.format || 'markdown'}
          />
        );
      })}
    </div>
  );
});
