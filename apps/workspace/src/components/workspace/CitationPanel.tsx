import React from 'react';

import { X, FileText, ChevronRight, Globe, Database, BookOpen, Eye } from 'lucide-react';
import { useUIStore, useChatStore } from '@/stores';
import type { SelectedDocument } from '@/stores/ui/types';
import type { WebTrustTier } from '@/lib/streaming/types';

interface CitationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

// Icon for source type
const SourceTypeIcon: React.FC<{ type: string; className?: string }> = ({ type, className }) => {
  switch (type) {
    case 'web':
      return <Globe className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'knowledge_base':
      return <BookOpen className={className} />;
    default:
      return <FileText className={className} />;
  }
};

// v4 late-April 2026 — visible trust-tier badge for web citations
const TRUST_TIER_BADGE: Record<WebTrustTier, { label: string; className: string }> = {
  1: { label: 'Primary', className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  2: { label: 'Secondary', className: 'bg-foreground/10 text-muted-foreground' },
  3: { label: 'Unclassified', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  4: { label: 'Untrusted', className: 'bg-red-500/15 text-red-700 dark:text-red-400' },
};

const CitationPanel: React.FC<CitationPanelProps> = ({ isOpen, onClose }) => {
  // Get citation panel state from UI store
  const showDocPanel = useUIStore(state => state.workspaceUI.showDocPanel);
  const showSidebarWithPanels = useUIStore(state => state.workspaceUI.showSidebarWithPanels);
  const selectedCitation = useUIStore(state => state.workspaceUI.selectedCitation);
  const setSelectedCitation = useUIStore(state => state.setSelectedCitation);
  const openDocPanel = useUIStore(state => state.openDocPanel);

  // Get citation state from current message metadata (citations are persisted, not streaming state)
  const currentConversationId = useChatStore(state => state.currentConversationId);
  const messagesByConversation = useChatStore(state => state.messagesByConversation);
  const currentMessages = currentConversationId ? messagesByConversation.get(currentConversationId) ?? [] : [];
  const lastAssistantMsg = [...currentMessages].reverse().find(m => m.role === 'assistant');
  const metadata = lastAssistantMsg?.metadata;
  const citationState = metadata ? {
    sources: metadata.sources ?? [],
    citationMap: metadata.citations ?? [],
  } : { sources: [], citationMap: [] };

  // Sidebar offset when collapsed sidebar is shown with panels (56px)
  const sidebarOffset = showSidebarWithPanels ? 56 : 0;

  // Calculate effective width - if doc panel is also open, take 37.5%
  const effectiveWidth = showDocPanel ? 37.5 : 50;

  // Get all sources for the list view
  const sources = citationState.sources;
  const citationMap = citationState.citationMap;

  // v4 late-April 2026 (Tranche 11/12) — partition the citation list into
  // document / web sub-sections, mirroring the PPTX appendix layout.
  const documentCitations = citationMap.filter((c) => c.source_type !== 'web');
  const webCitations = citationMap.filter((c) => c.source_type === 'web');

  const hasAnything = sources.length > 0 || citationMap.length > 0;

  return (
    <>
      {isOpen && (
        <div
          style={{ width: `calc(${effectiveWidth}% - ${sidebarOffset / 2}px)` }}
          className="fixed right-0 top-[52px] h-[calc(100%-52px)] flex flex-col z-40 bg-muted/30"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-normal text-foreground">
                Sources
              </span>
              {sources.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  ({sources.length})
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded transition-colors hover:bg-muted"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto">
            {selectedCitation ? (
              /* Selected Citation Detail View */
              <div className="p-4 space-y-4">
                {/* Back button */}
                <button
                  onClick={() => setSelectedCitation(null)}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ChevronRight className="w-3 h-3 rotate-180" />
                  Back to sources
                </button>

                {/* Source Title */}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-normal tracking-[-0.07em] text-foreground">
                    {selectedCitation.source_title}
                  </h3>
                </div>

                {/* Page Reference */}
                {selectedCitation.page && (
                  <div className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                    Page {selectedCitation.page}
                  </div>
                )}

                {/* Citation Text */}
                <div className="p-3 bg-muted/50 border border-border">
                  <p className="text-sm font-normal tracking-[-0.07em] text-foreground leading-relaxed whitespace-pre-wrap">
                    {selectedCitation.text}
                  </p>
                </div>

                {/* View Reference — opens full document in DocPanel */}
                <button
                  onClick={() => {
                    openDocPanel({
                      artifact_id: selectedCitation.source_id || '',
                      type: 'document',
                      title: selectedCitation.source_title,
                      content: selectedCitation.text,
                      format: 'markdown',
                      source: 'vault',
                      fileId: selectedCitation.source_id,
                      highlightText: selectedCitation.text,
                    } as SelectedDocument);
                  }}
                  className="flex items-center gap-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View Reference
                </button>
              </div>
            ) : hasAnything ? (
              /* Sources List View — grouped by marker type */
              <div>
                {/* --- Documents / Vault / Knowledge base --- */}
                {(sources.length > 0 || documentCitations.length > 0) && (
                  <section>
                    <h4 className="px-4 py-2 text-[10px] font-semibold tracking-[-0.07em] text-muted-foreground uppercase bg-muted/30 border-b border-border">
                      Sources
                    </h4>
                    <div className="divide-y divide-border">
                      {sources.map((source, idx) => (
                        <button
                          key={`${source.source_id}-${idx}`}
                          onClick={() => setSelectedCitation({
                            text: source.location?.text_excerpt || '',
                            source_id: source.source_id,
                            source_title: source.title,
                            page: source.location?.page,
                          })}
                          className="w-full px-4 py-3 flex items-start gap-3 text-left hover:bg-muted/50 transition-colors"
                        >
                          <SourceTypeIcon
                            type={source.source_type}
                            className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-normal text-foreground truncate">
                              {source.title}
                            </p>
                            {source.location?.text_excerpt && (
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                {source.location.text_excerpt}
                              </p>
                            )}
                            {source.location?.page && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Page {source.location.page}
                              </p>
                            )}
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        </button>
                      ))}

                      {/* Inline citation map for docs (fallback when sources array is empty) */}
                      {sources.length === 0 && documentCitations.map((citation, idx) => (
                        <button
                          key={`citation-${citation.source_id}-${idx}`}
                          onClick={() => setSelectedCitation({
                            text: citation.location?.text_excerpt || '',
                            source_id: citation.source_id,
                            source_title: citation.title,
                            page: citation.location?.page,
                          })}
                          className="w-full px-4 py-3 flex items-start gap-3 text-left hover:bg-muted/50 transition-colors"
                        >
                          <SourceTypeIcon
                            type={citation.source_type}
                            className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                {citation.marker}
                              </span>
                              <p className="text-sm font-normal text-foreground truncate">
                                {citation.title}
                              </p>
                            </div>
                            {citation.location?.text_excerpt && (
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                {citation.location.text_excerpt}
                              </p>
                            )}
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* --- Web sources with trust-tier badges --- */}
                {webCitations.length > 0 && (
                  <section>
                    <h4 className="px-4 py-2 text-[10px] font-semibold tracking-[-0.07em] text-muted-foreground uppercase bg-muted/30 border-y border-border flex items-center gap-1.5">
                      <Globe className="w-3 h-3" />
                      Web
                    </h4>
                    <div className="divide-y divide-border">
                      {webCitations.map((citation, idx) => {
                        const tier = citation.trust_tier;
                        const href = citation.deep_link_uri;
                        return (
                          <a
                            key={`web-${citation.source_id}-${idx}`}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full px-4 py-3 flex items-start gap-3 text-left hover:bg-muted/50 transition-colors"
                            data-trust-tier={tier}
                            data-trust-label={citation.trust_label}
                          >
                            <Globe className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                  {citation.marker}
                                </span>
                                <p className="text-sm font-normal text-foreground truncate flex-1">
                                  {citation.title}
                                </p>
                                {tier != null && (
                                  <span className={`text-[9px] font-medium tracking-[-0.07em] px-1.5 py-0.5 whitespace-nowrap ${TRUST_TIER_BADGE[tier].className}`}>
                                    {TRUST_TIER_BADGE[tier].label}
                                  </span>
                                )}
                              </div>
                              {citation.domain && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {citation.domain}
                                  {citation.published_at ? ` · ${citation.published_at.slice(0, 10)}` : ''}
                                </p>
                              )}
                              {citation.location?.text_excerpt && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                  {citation.location.text_excerpt}
                                </p>
                              )}
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </section>
                )}

              </div>
            ) : (
              /* Empty State */
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-muted-foreground">
                  No sources available
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CitationPanel;
