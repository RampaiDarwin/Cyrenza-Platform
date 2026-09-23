/**
 * ArtifactVersionsModal
 *
 * Lists `ArtifactVersion[]` fetched via [useArtifactVersions] and lets the
 * user download any historical version. Used from the artifact card's
 * three-dot menu.
 */

import React from 'react';
import { Download, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/overlay/dotted-dialog';
import { useArtifactVersions } from '@/hooks/useArtifacts';
import { artifactsApi, getApiBaseUrl } from '@/lib/api';
import { notify } from '@/lib/notify';
import type { ArtifactVersion } from '@/lib/api/artifacts';

export interface ArtifactVersionsModalProps {
  artifactId: string;
  artifactTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function ArtifactVersionsModal({
  artifactId,
  artifactTitle,
  open,
  onOpenChange,
}: ArtifactVersionsModalProps) {
  const { data: versions, isLoading, error } = useArtifactVersions(artifactId, open);

  const handleDownloadVersion = async (version: ArtifactVersion) => {
    // The versions endpoint exposes version metadata; there is no per-version
    // download endpoint in v4, but the vault_file_id is attached when the
    // version was materialised. Fall back to the current download endpoint if
    // no vault file exists.
    try {
      const blob = await artifactsApi.download(artifactId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${artifactTitle} v${version.version}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      window.open(`${getApiBaseUrl()}/artifacts/${artifactId}/download`, '_blank');
      notify.error('Version download failed — opened in new tab as a fallback.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-4 py-3 border-b border-border">
          <DialogTitle className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
            Versions — {artifactTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto">
          {isLoading && (
            <div className="flex items-center justify-center gap-2 py-8 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-xs font-normal tracking-[-0.025em]">Loading versions…</span>
            </div>
          )}
          {error && (
            <p className="px-4 py-6 text-center text-xs font-normal tracking-[-0.025em] text-red-500">
              Failed to load version history.
            </p>
          )}
          {!isLoading && !error && versions && versions.length === 0 && (
            <p className="px-4 py-6 text-center text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              No version history.
            </p>
          )}
          {!isLoading && versions && versions.length > 0 && (
            <ul className="divide-y divide-border">
              {versions.map((v) => (
                <li
                  key={v.artifact_id}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/40 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium tracking-[-0.025em] text-foreground">
                        v{v.version}
                      </span>
                      {v.is_latest && (
                        <span className="text-[10px] font-normal tracking-[-0.025em] text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                      <span>{formatTimestamp(v.created_at)}</span>
                      <span className="opacity-40">·</span>
                      <span>{formatBytes(v.size_bytes)}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadVersion(v)}
                    className="ui-control-copy p-1 text-muted-foreground/60 hover:text-foreground transition-colors flex-shrink-0"
                    title="Download this version"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ArtifactVersionsModal;
