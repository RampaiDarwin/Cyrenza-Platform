/**
 * ProvenanceDetailsPanel
 *
 * Shows all sources and citations with details.
 * Minimal, clean window into backend information sources.
 */

import React, { useState } from 'react';
import { FileText, ExternalLink, ChevronDown } from 'lucide-react';
import type { ProvenanceSource } from '@/stores/chat/types';

interface ProvenanceDetailsPanelProps {
  sources?: ProvenanceSource[];
}

export const ProvenanceDetailsPanel: React.FC<ProvenanceDetailsPanelProps> = ({ sources }) => {
  const [expanded, setExpanded] = useState(false);

  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <div className="border border-border bg-background/50 rounded-lg p-3 space-y-2">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full hover:text-foreground transition-colors text-muted-foreground"
      >
        <FileText className="w-3.5 h-3.5" />
        <span className="text-xs font-normal tracking-[-0.07em]">
          Sources ({sources.length})
        </span>
        <ChevronDown
          className={`w-3 h-3 ml-auto transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Sources */}
      {expanded && (
        <div className="pl-5 space-y-1.5 pt-1 border-t border-border/30">
          {sources.map((source, idx) => (
            <div key={idx} className="text-xs space-y-0.5">
              <div className="font-normal tracking-[-0.07em] text-foreground flex items-center gap-1">
                {source.title}
                {source.location?.deep_link_uri && (
                  <a
                    href={source.location.deep_link_uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
              <div className="tracking-[-0.07em] text-muted-foreground/70">
                {source.source_type}
                {source.location?.page && ` • Page ${source.location.page}`}
              </div>
              {source.location?.text_excerpt && (
                <div className="tracking-[-0.07em] text-muted-foreground/60 italic mt-1 pl-2 border-l border-border/30">
                  "{source.location.text_excerpt.substring(0, 100)}..."
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Collapsed preview */}
      {!expanded && sources.length > 0 && (
        <div className="pl-5 text-xs tracking-[-0.07em] text-muted-foreground/70">
          {sources[0].title}
          {sources.length > 1 && ` + ${sources.length - 1} more`}
        </div>
      )}
    </div>
  );
};

export default ProvenanceDetailsPanel;
