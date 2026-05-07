import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Workflow, MoreHorizontal, Trash2, Plus } from 'lucide-react';
import { useWorkflowsStore, useWorkspacesStore } from '@/stores';
import { useUIStore } from '@/stores';
import { formatRelativeTime } from '@/utils';
import { WorkflowDetail } from './WorkflowDetail';

type StatusFilter = 'active' | 'archived';

/**
 * Workflows Library Page
 *
 * Lists saved workflows as cards sorted by last_run_at.
 * Mirrors Vault.tsx and Records.tsx layout: scrollable page inside
 * max-w-7xl container, 3-col grid with h-48 fixed-height cards,
 * search bar in bg-muted, kebab menu on hover.
 */
export function Workflows() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [menuId, setMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Store
  const workflows = useWorkflowsStore((s) => s.workflows);
  const isLoading = useWorkflowsStore((s) => s.isLoading);
  const loadWorkflows = useWorkflowsStore((s) => s.loadWorkflows);
  const archiveWorkflow = useWorkflowsStore((s) => s.archiveWorkflow);
  const setCurrentWorkflow = useWorkflowsStore((s) => s.setCurrentWorkflow);
  const currentWorkflowId = useWorkflowsStore((s) => s.currentWorkflowId);

  // Workspace context
  const currentWorkspaceId = useWorkspacesStore((s) => s.currentWorkspaceId);

  // Breadcrumb
  const setBreadcrumbTrail = useUIStore((s) => s.setBreadcrumbTrail);
  const breadcrumbResetTrigger = useUIStore((s) => s.navigation.breadcrumbResetTrigger);

  // Load on mount + workspace/status change
  useEffect(() => {
    loadWorkflows(currentWorkspaceId ?? undefined, statusFilter);
  }, [loadWorkflows, currentWorkspaceId, statusFilter]);

  // Breadcrumb reset from header navigation
  useEffect(() => {
    if (breadcrumbResetTrigger > 0) {
      setCurrentWorkflow(null);
    }
  }, [breadcrumbResetTrigger, setCurrentWorkflow]);

  // Breadcrumb sync — WorkspaceHeader already renders "Workflows" as the
  // route-level crumb, so we only append trail items when viewing a detail.
  useEffect(() => {
    if (currentWorkflowId) {
      const w = workflows.get(currentWorkflowId);
      setBreadcrumbTrail([{ label: w?.name || 'Workflow' }]);
    } else {
      setBreadcrumbTrail([]);
    }
  }, [currentWorkflowId, workflows, setBreadcrumbTrail]);

  // Filtered list
  const workflowList = useMemo(() => {
    const all = Array.from(workflows.values());
    if (!searchQuery) return all;
    const q = searchQuery.toLowerCase();
    return all.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q),
    );
  }, [workflows, searchQuery]);

  // Close menu on outside click (matches Vault pattern)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMenuClick = (e: React.MouseEvent, workflowId: string) => {
    e.stopPropagation();
    setMenuId(menuId === workflowId ? null : workflowId);
  };

  const handleArchive = useCallback(
    async (e: React.MouseEvent, workflowId: string) => {
      e.stopPropagation();
      setMenuId(null);
      await archiveWorkflow(workflowId);
    },
    [archiveWorkflow],
  );

  // Detail view — in-place swap (mirrors Records.tsx pattern)
  if (currentWorkflowId) {
    return (
      <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
          <WorkflowDetail
            workflowId={currentWorkflowId}
            onBack={() => setCurrentWorkflow(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">

        {/* Description */}
        <p className="text-sm font-normal tracking-[-0.07em] mb-6 text-muted-foreground">
          Saved procedures you can re-run with your firm's knowledge built in.
        </p>

        {/* Search Bar and Status Filter */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative w-full md:w-[calc(33.333%-2px)]">
            <input
              type="text"
              placeholder="Find workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.07em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder:text-muted-foreground"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="M21 21l-4.35-4.35"/>
              </svg>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {([
              { value: 'active' as const, label: 'Active' },
              { value: 'archived' as const, label: 'Archived' },
            ]).map((option) => (
              <button
                key={option.value}
                onClick={() => setStatusFilter(option.value)}
                className={`px-2.5 py-1.5 text-xs font-normal tracking-[-0.07em] transition-colors ${
                  statusFilter === option.value
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Workflow Grid */}
        <div className="max-w-7xl">
          {isLoading && workflowList.length === 0 ? (
            <div className="col-span-3 text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground animate-spin rounded-full" />
              </div>
              <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                Loading workflows...
              </p>
            </div>
          ) : workflowList.length === 0 ? (
            <div className="grid md:grid-cols-3 gap-1">
              <div className="col-span-3 text-center py-20 border bg-card border-border">
                <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                  <Workflow className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                  {searchQuery
                    ? 'No Workflows Found'
                    : statusFilter === 'archived'
                      ? 'No Archived Workflows'
                      : 'No Workflows Yet'}
                </h3>
                <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                  {searchQuery
                    ? 'Try a different search term.'
                    : statusFilter === 'archived'
                      ? 'Archived workflows will appear here.'
                      : 'Save your next successful chat conversation as a workflow to get started.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-1">
              {workflowList.map((w) => (
                <div
                  key={w.workflow_id}
                  onClick={() => setCurrentWorkflow(w.workflow_id)}
                  className="relative p-4 border h-48 flex flex-col transition-shadow hover:shadow-lg cursor-pointer group bg-card border-border hover:border-muted-foreground/30"
                >
                  {/* Top row — run count and menu */}
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                      {w.run_count} run{w.run_count !== 1 ? 's' : ''}
                    </span>
                    <div className="relative" ref={menuId === w.workflow_id ? menuRef : null}>
                      <button
                        onClick={(e) => handleMenuClick(e, w.workflow_id)}
                        className={`p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent ${menuId === w.workflow_id ? 'opacity-100' : ''}`}
                      >
                        <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                      </button>
                      {menuId === w.workflow_id && (
                        <div className="absolute right-0 top-full mt-1 w-32 py-1 rounded-lg shadow-lg border z-50 overflow-hidden bg-popover border-border">
                          {statusFilter === 'active' && (
                            <button
                              onClick={(e) => handleArchive(e, w.workflow_id)}
                              className="w-[calc(100%-12px)] mx-1.5 px-2 py-1 text-left text-xs font-normal tracking-[-0.07em] flex items-center gap-2.5 rounded-lg transition-all text-red-500 hover:bg-accent"
                            >
                              <Trash2 className="w-3 h-3" />
                              Archive
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Centered Icon */}
                  <div className="flex-1 flex items-center justify-center">
                    {w.icon ? (
                      <span className="text-3xl">{w.icon}</span>
                    ) : (
                      <Workflow className="w-10 h-10 text-muted-foreground/50" />
                    )}
                  </div>

                  {/* Name and description */}
                  <div>
                    <h3 className="text-sm font-normal tracking-[-0.07em] mb-1 text-left text-foreground">
                      {w.name}
                    </h3>
                    {w.description && (
                      <p className="text-xs font-normal tracking-[-0.07em] text-left text-muted-foreground line-clamp-1">
                        {w.description}
                      </p>
                    )}
                  </div>

                  {/* Footer — last run */}
                  <div className="mt-auto pt-3 border-t border-border">
                    <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                      {w.last_run_at
                        ? `Last run ${formatRelativeTime(w.last_run_at)}`
                        : 'Never run'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
