/**
 * ConversationDeliverablesButton
 *
 * Header-bar chip that shows the work products produced in the current
 * conversation and opens a popover listing them. Each row opens the
 * [ArtifactFullViewModal] or downloads directly.
 *
 * Mounted by [WorkspaceHeader] when the user is in a session view with an
 * active conversation — invisible otherwise.
 */

import React, { useState } from 'react';
import { FileText, DownloadSimple as Download, ArrowsOutSimple as Maximize2 } from '@phosphor-icons/react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/overlay/popover';
import { useConversationArtifacts } from '@/hooks/useArtifacts';
import { ArtifactFullViewModal } from '@/components/workspace/ArtifactFullViewModal';
import { artifactsApi, getApiBaseUrl } from '@/lib/api';
import { notify } from '@/lib/notify';
import type { ConversationArtifactSummary } from '@/lib/api/artifacts';

interface ConversationDeliverablesButtonProps {
  conversationId: string;
}

function formatSize(bytes?: number): string | null {
  if (bytes == null || bytes <= 0) return null;
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export const ConversationDeliverablesButton: React.FC<ConversationDeliverablesButtonProps> = ({
  conversationId,
}) => {
  const { data: artifacts = [], isLoading } = useConversationArtifacts(conversationId);
  const [selected, setSelected] = useState<ConversationArtifactSummary | null>(null);

  const handleDownload = async (a: ConversationArtifactSummary) => {
    try {
      const blob = await artifactsApi.download(a.artifact_id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${a.title}.${a.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Fall back to opening the backend download URL in a new tab
      const base = getApiBaseUrl();
      window.open(`${base}/artifacts/${a.artifact_id}/download`, '_blank');
      notify.error('Download failed — opened in new tab as a fallback.');
    }
  };

  // Render nothing when there are zero artifacts — including during initial
  // load. This avoids the brief "0 artifacts" flash on session entry (and on
  // temp conversations where the backend 404s the list call). The chip is
  // supplementary info; no value in showing a loading skeleton for it.
  if (artifacts.length === 0) return null;

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="ui-control-copy flex items-center gap-1.5 px-2 py-1    text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded transition-colors"
            title="Conversation work products"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>
              {artifacts.length} {artifacts.length === 1 ? 'work product' : 'work products'}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 p-0 max-h-[60vh] overflow-y-auto">
          <div className="border-b border-border/70 px-3 py-2">
            <h3 className="ui-control-copy text-xs font-medium text-muted-foreground">
              Work products in this conversation
            </h3>
          </div>
          {isLoading ? (
            <div className="px-3 py-4 text-center text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Loading…
            </div>
          ) : (
            <ul className="divide-y divide-border/70">
              {artifacts.map((a) => {
                const sizeLabel = formatSize(a.size_bytes);
                return (
                  <li
                    key={a.artifact_id}
                    className="flex items-center gap-2 px-3 py-2 transition-colors hover:bg-accent/60"
                  >
                    <FileText className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="ui-control-copy truncate text-foreground">
                        {a.title}
                      </p>
                      <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground flex items-center gap-1.5">
                        <span className="uppercase">{a.format}</span>
                        {sizeLabel && (
                          <>
                            <span className="opacity-40">·</span>
                            <span>{sizeLabel}</span>
                          </>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(a)}
                      className="ui-control-copy p-1 text-muted-foreground/60 hover:text-foreground transition-colors flex-shrink-0"
                      title="Full view"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(a)}
                      className="ui-control-copy p-1 text-muted-foreground/60 hover:text-foreground transition-colors flex-shrink-0"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </PopoverContent>
      </Popover>

      {selected && (
        <ArtifactFullViewModal
          artifactId={selected.artifact_id}
          title={selected.title}
          format={selected.format}
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
          publicUrl={selected.download_url}
          onDownload={() => handleDownload(selected)}
        />
      )}
    </>
  );
};

export default ConversationDeliverablesButton;
