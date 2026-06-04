import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Workflow, MoreHorizontal, Trash2, ChevronDown, Check, X } from 'lucide-react';
import { useWorkflowsStore, useWorkspacesStore } from '@/stores';
import { useUIStore } from '@/stores';
import { formatRelativeTime } from '@/utils';
import { WorkflowDetail } from './WorkflowDetail';
import type {
  WorkflowSummary,
  WorkflowSource,
  WorkflowVertical,
  DeliverableType,
} from '@/lib/api/workflows';

// =============================================================================
// LABELS + FORMATTERS
// =============================================================================

const VERTICAL_LABELS: Record<WorkflowVertical, string> = {
  legal: 'Legal',
  finance: 'Finance',
  insurance: 'Insurance',
  commercial_real_estate: 'CRE',
  residential_real_estate: 'Residential RE',
  consulting: 'Consulting',
  marketing: 'Marketing',
  business: 'Business',
};

const DELIVERABLE_LABELS: Record<DeliverableType, string> = {
  memo: 'Memo',
  comparative_analysis: 'Comparative',
  draft_agreement: 'Draft Agreement',
  markup_document: 'Markup',
  issue_list: 'Issue List',
  extraction: 'Extraction',
  impact_assessment: 'Impact',
  application_filing: 'Application',
};

function prettyPracticeArea(slug: string): string {
  return slug
    .split('_')
    .map((part) => (part.toLowerCase() === 'and' ? '&' : part.charAt(0).toUpperCase() + part.slice(1)))
    .join(' ');
}

function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  if (seconds < 60) return `~${seconds}s`;
  const minutes = Math.round(seconds / 60);
  return `~${minutes} min`;
}

function sourceLabel(source: WorkflowSource, forkedFrom?: string | null): string {
  if (source === 'platform') return 'By Cyrenza';
  if (forkedFrom) return 'Forked';
  return 'By your firm';
}

function buildMetaParts(w: WorkflowSummary): { left: string; right: string | null } {
  const leftParts: string[] = [];
  if (w.vertical) leftParts.push(VERTICAL_LABELS[w.vertical] ?? w.vertical);
  if (w.practice_area) leftParts.push(prettyPracticeArea(w.practice_area));
  if (w.deliverable_type) leftParts.push(DELIVERABLE_LABELS[w.deliverable_type] ?? w.deliverable_type);

  // Time-related text lives on the right of the footer. User workflows show
  // last-run / never-run; platform procedures fall back to estimated duration.
  let right: string | null = null;
  if (w.source === 'user') {
    if (w.last_run_at) right = `Last run ${formatRelativeTime(w.last_run_at)}`;
    else if (w.run_count === 0) right = 'Never run';
  }
  if (!right) {
    const dur = formatDuration(w.estimated_duration_seconds);
    if (dur) right = dur;
  }

  return {
    left: leftParts.join(' · ') || 'Procedure',
    right,
  };
}

// =============================================================================
// FILTER DROPDOWN — mirrors the Records "Categories" dropdown pattern
// =============================================================================

type FacetCounts = Record<string, number>;

function FilterDropdown<T extends string>({
  label,
  options,
  selected,
  counts,
  onChange,
  formatLabel,
}: {
  label: string;
  options: T[];
  selected: T | null;
  counts: FacetCounts;
  onChange: (next: T | null) => void;
  formatLabel?: (value: T) => string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  if (options.length === 0) return null;

  const selectedDisplay = selected ? (formatLabel ? formatLabel(selected) : selected) : null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 px-3 py-2 text-xs font-normal tracking-[-0.07em] transition-colors ${
          selected
            ? 'bg-foreground text-background'
            : 'bg-muted text-muted-foreground hover:bg-accent'
        }`}
      >
        {selectedDisplay ? `${label}: ${selectedDisplay}` : label}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 min-w-[180px] py-1 border shadow-lg rounded-lg z-50 overflow-hidden bg-card border-border max-h-72 overflow-y-auto">
          {selected && (
            <>
              <button
                onClick={() => {
                  onChange(null);
                  setOpen(false);
                }}
                className="w-[calc(100%-12px)] mx-1.5 flex items-center justify-between px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-all rounded-lg text-muted-foreground hover:bg-accent"
              >
                <span>Clear</span>
                <X className="w-3 h-3" />
              </button>
              <div className="my-1 mx-1.5 border-t border-border" />
            </>
          )}
          {options.map((value) => {
            const isActive = selected === value;
            const optionLabel = formatLabel ? formatLabel(value) : value;
            const count = counts[value] ?? 0;
            return (
              <button
                key={value}
                onClick={() => {
                  onChange(isActive ? null : value);
                  setOpen(false);
                }}
                className="w-[calc(100%-12px)] mx-1.5 flex items-center justify-between px-2 py-1 text-xs font-normal tracking-[-0.07em] transition-all rounded-lg text-muted-foreground hover:bg-accent"
              >
                <span className="truncate">
                  {optionLabel} <span className="opacity-60">({count})</span>
                </span>
                {isActive && <Check className="w-3 h-3 flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// MAIN
// =============================================================================

type StatusFilter = 'active' | 'archived';

export function Workflows() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('active');
  const [menuId, setMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Store
  const workflows = useWorkflowsStore((s) => s.workflows);
  const filters = useWorkflowsStore((s) => s.filters);
  const setFilters = useWorkflowsStore((s) => s.setFilters);
  const resetFilters = useWorkflowsStore((s) => s.resetFilters);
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

  useEffect(() => {
    const includeWorkspace = filters.source !== 'platform';
    loadWorkflows({
      source: filters.source,
      workspace_id: includeWorkspace ? currentWorkspaceId ?? undefined : undefined,
      vertical: filters.vertical ?? undefined,
      practice_area: filters.practice_area ?? undefined,
      deliverable_type: filters.deliverable_type ?? undefined,
      jurisdiction: filters.jurisdiction ?? undefined,
      search: filters.search.trim() || undefined,
      status: statusFilter,
      // Backend max is 500. Once the unified library exceeds 500 entries
      // (catalog growth + per-firm forks/saves), we'll need real pagination
      // on the gallery — track offset, render a "Load more" affordance,
      // append rather than replace the workflows map.
      limit: 500,
    });
  }, [
    loadWorkflows,
    currentWorkspaceId,
    statusFilter,
    filters.source,
    filters.vertical,
    filters.practice_area,
    filters.deliverable_type,
    filters.jurisdiction,
    filters.search,
  ]);

  useEffect(() => {
    if (breadcrumbResetTrigger > 0) setCurrentWorkflow(null);
  }, [breadcrumbResetTrigger, setCurrentWorkflow]);

  useEffect(() => {
    if (currentWorkflowId) {
      const w = workflows.get(currentWorkflowId);
      setBreadcrumbTrail([{ label: w?.name || 'Workflow' }]);
    } else {
      setBreadcrumbTrail([]);
    }
  }, [currentWorkflowId, workflows, setBreadcrumbTrail]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const list = useMemo<WorkflowSummary[]>(() => Array.from(workflows.values()), [workflows]);

  const facetCounts = useMemo(() => {
    const verticals: FacetCounts = {};
    const practiceAreas: FacetCounts = {};
    const deliverables: FacetCounts = {};
    const jurisdictions: FacetCounts = {};
    for (const w of list) {
      if (w.vertical) verticals[w.vertical] = (verticals[w.vertical] ?? 0) + 1;
      if (w.practice_area) practiceAreas[w.practice_area] = (practiceAreas[w.practice_area] ?? 0) + 1;
      if (w.deliverable_type) deliverables[w.deliverable_type] = (deliverables[w.deliverable_type] ?? 0) + 1;
      for (const j of w.jurisdictions ?? []) jurisdictions[j] = (jurisdictions[j] ?? 0) + 1;
    }
    return { verticals, practiceAreas, deliverables, jurisdictions };
  }, [list]);

  const verticalOptions = useMemo<WorkflowVertical[]>(
    () => (Object.keys(facetCounts.verticals) as WorkflowVertical[]).sort(),
    [facetCounts.verticals],
  );
  const practiceAreaOptions = useMemo<string[]>(
    () => Object.keys(facetCounts.practiceAreas).sort(),
    [facetCounts.practiceAreas],
  );
  const deliverableOptions = useMemo<DeliverableType[]>(
    () => (Object.keys(facetCounts.deliverables) as DeliverableType[]).sort(),
    [facetCounts.deliverables],
  );
  const jurisdictionOptions = useMemo<string[]>(
    () => Object.keys(facetCounts.jurisdictions).sort(),
    [facetCounts.jurisdictions],
  );

  const filterCount =
    (filters.vertical ? 1 : 0) +
    (filters.practice_area ? 1 : 0) +
    (filters.deliverable_type ? 1 : 0) +
    (filters.jurisdiction ? 1 : 0);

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
          The Cyrenza procedure library plus your firm's saved workflows. Run, fork, and customize.
        </p>

        {/* Search + status row */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative w-full md:w-[calc(33.333%-2px)]">
            <input
              type="text"
              placeholder="Find workflows..."
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.07em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder:text-muted-foreground"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {(
              [
                { value: 'active' as const, label: 'Active' },
                { value: 'archived' as const, label: 'Archived' },
              ]
            ).map((option) => (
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

        {/* Source tabs — spacing matches Records */}
        <div className="flex border-b gap-2 border-border mb-4">
          {(
            [
              { value: 'all' as const, label: 'All' },
              { value: 'platform' as const, label: 'By Cyrenza' },
              { value: 'user' as const, label: 'By your firm' },
            ]
          ).map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilters({ source: tab.value })}
              className={`px-4 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 rounded-none transition-colors ${
                filters.source === tab.value
                  ? 'border-foreground text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filter row — count on the left, filter dropdowns on the right */}
        <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
            {isLoading && list.length === 0
              ? 'Loading…'
              : `${list.length} workflow${list.length !== 1 ? 's' : ''}`}
          </p>
          <div className="flex items-center flex-wrap gap-2">
          <FilterDropdown<WorkflowVertical>
            label="Vertical"
            options={verticalOptions}
            selected={filters.vertical}
            counts={facetCounts.verticals}
            onChange={(v) => setFilters({ vertical: v })}
            formatLabel={(v) => VERTICAL_LABELS[v] ?? v}
          />
          <FilterDropdown<string>
            label="Practice"
            options={practiceAreaOptions}
            selected={filters.practice_area}
            counts={facetCounts.practiceAreas}
            onChange={(v) => setFilters({ practice_area: v })}
            formatLabel={prettyPracticeArea}
          />
          <FilterDropdown<DeliverableType>
            label="Deliverable"
            options={deliverableOptions}
            selected={filters.deliverable_type}
            counts={facetCounts.deliverables}
            onChange={(v) => setFilters({ deliverable_type: v })}
            formatLabel={(v) => DELIVERABLE_LABELS[v] ?? v}
          />
          <FilterDropdown<string>
            label="Jurisdiction"
            options={jurisdictionOptions}
            selected={filters.jurisdiction}
            counts={facetCounts.jurisdictions}
            onChange={(v) => setFilters({ jurisdiction: v })}
            formatLabel={(v) => v.toUpperCase()}
          />
          {filterCount > 0 && (
            <button
              onClick={resetFilters}
              className="ml-1 px-2 py-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear filters
            </button>
          )}
          </div>
        </div>

        {/* Cards grid */}
        <div className="max-w-7xl">
          {isLoading && list.length === 0 ? (
            <div className="text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground animate-spin rounded-full" />
              </div>
              <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                Loading workflows...
              </p>
            </div>
          ) : list.length === 0 ? (
            <div className="text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <Workflow className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                {filters.search
                  ? 'No workflows found'
                  : filters.source === 'user'
                    ? 'Nothing saved yet'
                    : statusFilter === 'archived'
                      ? 'No archived workflows'
                      : 'No workflows match these filters'}
              </h3>
              <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
                {filters.source === 'user' ? (
                  <>
                    You haven't forked or saved any procedures yet.{' '}
                    <button
                      onClick={() => setFilters({ source: 'platform' })}
                      className="underline hover:text-foreground transition-colors"
                    >
                      Browse Cyrenza's library
                    </button>
                    .
                  </>
                ) : filterCount > 0 ? (
                  <button
                    onClick={resetFilters}
                    className="underline hover:text-foreground transition-colors"
                  >
                    Clear filters
                  </button>
                ) : (
                  'Save your next successful chat as a workflow, or fork a Cyrenza procedure to get started.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-1">
              {list.map((w) => {
                const meta = buildMetaParts(w);
                return (
                  <div
                    key={w.workflow_id}
                    onClick={() => setCurrentWorkflow(w.workflow_id)}
                    className="relative p-4 border h-48 flex flex-col transition-shadow hover:shadow-lg cursor-pointer group bg-card border-border hover:border-muted-foreground/30"
                  >
                    {/* Top row — source label + (user-only) menu */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                          {sourceLabel(w.source, w.forked_from_workflow_id)}
                        </span>
                        {/* Plan Mode signal — catalog procedures default to
                            Plan Mode on every run, meaning the agent will ask
                            clarifying questions. Surfaced here so users see
                            it before clicking through to the run modal. */}
                        {w.source === 'platform' && (
                          <span className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground/80 px-1.5 py-0.5 bg-muted/60 border border-border/60">
                            Plan Mode
                          </span>
                        )}
                      </div>
                      {w.source === 'user' && (
                        <div
                          className="relative"
                          ref={menuId === w.workflow_id ? menuRef : null}
                        >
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
                      )}
                    </div>

                    {/* Title + description (no centered icon — text-focused) */}
                    <h3 className="mt-3 text-sm font-normal tracking-[-0.07em] text-left text-foreground line-clamp-1">
                      {w.name}
                    </h3>
                    {w.description && (
                      <p className="mt-1 text-xs font-normal tracking-[-0.07em] text-left text-muted-foreground line-clamp-3 leading-[1.55]">
                        {w.description}
                      </p>
                    )}

                    {/* Footer — category on the left, time on the right */}
                    <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-2">
                      <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground line-clamp-1 flex-1 min-w-0">
                        {meta.left}
                      </p>
                      {meta.right && (
                        <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground flex-shrink-0">
                          {meta.right}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
