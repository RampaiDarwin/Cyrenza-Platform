import { useState, useEffect, useCallback, useMemo } from 'react';
import { FileText, ChevronLeft, ChevronRight, Download, ExternalLink } from 'lucide-react';
import { useWorkspacesStore, useUIStore } from '@/stores';
import { artifactsApi } from '@/lib/api';
import type {
  WorkspaceArtifactSummary,
  WorkspaceArtifactFilters,
} from '@/lib/api/artifacts';
import { isApiError } from '@/lib/api/errors';
import { FormatIcon } from '@/components/ui/chat/artifact-download-card';
import { ArtifactFullViewModal } from '@/components/workspace/ArtifactFullViewModal';
import { downloadArtifact } from '@/lib/artifact-download';
import { Skeleton } from '@/components/ui/primitives/skeleton';

const PAGE_SIZE = 50;

const FORMAT_OPTIONS = ['', 'docx', 'pdf', 'pptx', 'xlsx', 'markdown', 'html', 'csv', 'json'];
const AUDIENCE_OPTIONS = ['', 'board', 'executive', 'client', 'internal_peer', 'regulator'];

export function WorkspaceArtifacts() {
  const currentWorkspaceId = useWorkspacesStore((s) => s.currentWorkspaceId);
  const currentWorkspace = useWorkspacesStore((s) =>
    s.currentWorkspaceId ? s.workspaces.get(s.currentWorkspaceId) : null
  );
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);

  const [items, setItems] = useState<WorkspaceArtifactSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<WorkspaceArtifactFilters>({});
  const [activeArtifact, setActiveArtifact] = useState<WorkspaceArtifactSummary | null>(null);

  const loadPage = useCallback(
    async (nextOffset: number) => {
      if (!currentWorkspaceId) return;
      setIsLoading(true);
      setError(null);
      try {
        const response = await artifactsApi.listByWorkspace(currentWorkspaceId, {
          ...filters,
          limit: PAGE_SIZE,
          offset: nextOffset,
        });
        setItems(response.items);
        setTotal(response.total);
        setOffset(response.offset);
      } catch (err) {
        if (isApiError(err) && err.code === 'WORKSPACE_NO_ACCESS') {
          setError("You don't have access to this workspace's artifacts.");
        } else {
          setError(
            err instanceof Error ? err.message : 'Failed to load artifacts'
          );
        }
        setItems([]);
        setTotal(0);
      } finally {
        setIsLoading(false);
      }
    },
    [currentWorkspaceId, filters]
  );

  useEffect(() => {
    setOffset(0);
    void loadPage(0);
  }, [loadPage]);

  const updateFilter = useCallback(
    <K extends keyof WorkspaceArtifactFilters>(
      key: K,
      value: WorkspaceArtifactFilters[K]
    ) => {
      setFilters((prev) => ({ ...prev, [key]: value || undefined }));
    },
    []
  );

  const pageInfo = useMemo(() => {
    const start = total === 0 ? 0 : offset + 1;
    const end = Math.min(offset + items.length, total);
    return { start, end };
  }, [offset, items.length, total]);

  const canPrev = offset > 0;
  const canNext = offset + items.length < total;

  if (!currentWorkspaceId) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        No workspace selected
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-12 pb-6">
        <div className="mb-6">
          <h1 className="text-lg font-normal tracking-[-0.025em] text-foreground">
            Artifacts
          </h1>
          <p className="text-sm text-muted-foreground font-normal tracking-[-0.025em] mt-1">
            All artifacts created across this workspace
            {currentWorkspace ? ` · ${currentWorkspace.name}` : ''}
          </p>
        </div>

        <div className="p-4 border bg-card border-border mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Type
            </label>
            <input
              type="text"
              value={filters.artifact_type ?? ''}
              onChange={(e) => updateFilter('artifact_type', e.target.value)}
              placeholder="e.g. due_diligence"
              className="w-full px-2 py-1.5 text-sm bg-transparent border border-border focus:outline-none focus:border-foreground font-normal tracking-[-0.025em]"
            />
          </div>
          <div>
            <label className="block text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Audience
            </label>
            <select
              value={filters.audience ?? ''}
              onChange={(e) => updateFilter('audience', e.target.value)}
              className="w-full px-2 py-1.5 text-sm bg-transparent border border-border focus:outline-none focus:border-foreground font-normal tracking-[-0.025em]"
            >
              {AUDIENCE_OPTIONS.map((a) => (
                <option key={a || 'any'} value={a}>
                  {a || 'Any audience'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Format
            </label>
            <select
              value={filters.format ?? ''}
              onChange={(e) => updateFilter('format', e.target.value)}
              className="w-full px-2 py-1.5 text-sm bg-transparent border border-border focus:outline-none focus:border-foreground font-normal tracking-[-0.025em]"
            >
              {FORMAT_OPTIONS.map((f) => (
                <option key={f || 'any'} value={f}>
                  {f || 'Any format'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1">
              Created after
            </label>
            <input
              type="date"
              value={filters.created_after?.slice(0, 10) ?? ''}
              onChange={(e) =>
                updateFilter(
                  'created_after',
                  e.target.value ? `${e.target.value}T00:00:00Z` : undefined
                )
              }
              className="w-full px-2 py-1.5 text-sm bg-transparent border border-border focus:outline-none focus:border-foreground font-normal tracking-[-0.025em]"
            />
          </div>
        </div>

        {error && (
          <div className="p-4 border border-red-500/30 bg-red-500/5 text-sm text-red-600 mb-4">
            {error}
          </div>
        )}

        <div className="border bg-card border-border">
          {isLoading ? (
            <div className="divide-y divide-border" aria-busy="true" aria-label="Loading artifacts">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <Skeleton className="h-4 w-4 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-2/5" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <FileText className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground font-normal tracking-[-0.025em]">
                No artifacts match these filters
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {items.map((item) => (
                <div
                  key={`${item.artifact_id}-${item.version}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-foreground/5 transition-colors"
                >
                  <FormatIcon format={item.format} />
                  <button
                    type="button"
                    onClick={() => setActiveArtifact(item)}
                    className="flex-1 min-w-0 text-left"
                    title="Preview"
                  >
                    <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                      {item.title}
                    </p>
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {item.format.toUpperCase()} · v{item.version}
                      {item.is_latest ? ' · latest' : ''} ·{' '}
                      {(item.size_bytes / 1024).toFixed(1)} KB ·{' '}
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentRoute('session');
                      // Conversation jump — set URL so the session loads it.
                      const url = new URL(window.location.href);
                      url.searchParams.set('conversation', item.conversation_id);
                      window.history.pushState({}, '', url.toString());
                    }}
                    className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                    title="Open conversation"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadArtifact({
                        artifactId: item.artifact_id,
                        downloadUrl: item.download_url,
                        title: item.title,
                        format: item.format,
                      })
                    }
                    className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                    title="Download"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {total > 0 && (
          <div className="flex items-center justify-between mt-4 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            <span>
              Showing {pageInfo.start}–{pageInfo.end} of {total}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => loadPage(Math.max(0, offset - PAGE_SIZE))}
                disabled={!canPrev || isLoading}
                className="p-1 disabled:opacity-30 hover:text-foreground transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => loadPage(offset + PAGE_SIZE)}
                disabled={!canNext || isLoading}
                className="p-1 disabled:opacity-30 hover:text-foreground transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {activeArtifact && (
          <ArtifactFullViewModal
            artifactId={activeArtifact.artifact_id}
            title={activeArtifact.title}
            format={activeArtifact.format}
            open={!!activeArtifact}
            onOpenChange={(o) => {
              if (!o) setActiveArtifact(null);
            }}
            publicUrl={activeArtifact.download_url}
            onDownload={() =>
              downloadArtifact({
                artifactId: activeArtifact.artifact_id,
                downloadUrl: activeArtifact.download_url,
                title: activeArtifact.title,
                format: activeArtifact.format,
              })
            }
          />
        )}
      </div>
    </div>
  );
}
