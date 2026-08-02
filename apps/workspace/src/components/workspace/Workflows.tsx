import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronRight,
  ExternalLink,
  FileText,
  MessageSquare,
  Pencil,
  Play,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { Briefcase } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  creApi,
  type ApprovalCheckpoint,
  type CreTableRow,
  type Deal,
  type DealAnalysisKind,
  type DealDetail,
  type DealDocument,
  type DealStatus,
  type DealVariance,
  type DecisionPackage,
  type DiligenceIssue,
  type InvestmentDecision,
  type ReviewStatus,
  type UnderwritingRun,
} from '@/lib/api/cre';
import { vaultApi } from '@/lib/api/vault';
import { useAuthStore, useWorkspacesStore } from '@/stores';

type DealView = 'overview' | 'documents' | 'analysis' | 'decision';
type AnalysisView =
  | DealAnalysisKind
  | 'reconciliation'
  | 'diligence'
  | 'underwriting';

const DEAL_VIEWS: Array<{ id: DealView; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'documents', label: 'Documents' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'decision', label: 'Decision' },
];

const ANALYSIS_VIEWS: Array<{ id: AnalysisView; label: string }> = [
  { id: 'rent-roll', label: 'Rent roll' },
  { id: 'operating-statement', label: 'Operating statement' },
  { id: 'leases', label: 'Leases' },
  { id: 'reconciliation', label: 'Reconciliation' },
  { id: 'diligence', label: 'Diligence' },
  { id: 'underwriting', label: 'Underwriting' },
];

const STAGE_LABELS: Record<string, string> = {
  intake: 'Intake',
  screening: 'Screening',
  underwriting: 'Underwriting',
  due_diligence: 'Due diligence',
  committee: 'Committee',
  approved: 'Approved',
  declined: 'Declined',
  closing: 'Closing',
  closed: 'Closed',
  archived: 'Archived',
};

const STATUS_LABELS: Record<DealStatus, string> = {
  active: 'Active',
  on_hold: 'On hold',
  completed: 'Completed',
  archived: 'Archived',
};

function formatDate(value?: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatMoney(value: string | number | null | undefined, currency = 'ZAR') {
  if (value === null || value === undefined || value === '') return '—';
  const amount = Number(value);
  if (!Number.isFinite(amount)) return String(value);
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return new Intl.NumberFormat('en-ZA').format(value);
  if (Array.isArray(value)) {
    return value.map((item) => formatValue(item)).join(', ');
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of ['amount', 'value', 'monthly', 'tenant_name', 'suite']) {
      if (record[key] !== undefined) return formatValue(record[key]);
    }
    return Object.entries(record)
      .map(([key, item]) => `${titleCase(key)}: ${formatValue(item)}`)
      .join(' · ');
  }
  return String(value);
}

function titleCase(value: string) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function evidenceLabel(locator: Record<string, unknown>) {
  const source = locator.filename
    || locator.source_file_name
    || locator.document_name
    || 'Source';
  const position = [
    locator.page ? `p. ${locator.page}` : null,
    locator.sheet ? `sheet ${locator.sheet}` : null,
    locator.table ? `table ${locator.table}` : null,
    locator.normalized_row ? `row ${locator.normalized_row}` : null,
    locator.cell ? `cell ${locator.cell}` : null,
  ].filter(Boolean);
  return `${source}${position.length ? ` · ${position.join(' · ')}` : ''}`;
}

function rowColumns(kind: DealAnalysisKind) {
  if (kind === 'rent-roll') {
    return ['suite', 'tenant_name', 'rentable_area', 'base_rent_monthly', 'lease_expiration_date', 'review_status'];
  }
  if (kind === 'operating-statement') {
    return ['line_item', 'normalized_category', 'amount', 'normalized_amount', 'statement_basis', 'review_status'];
  }
  return ['suite', 'tenant_name', 'record_type', 'expiration_date', 'recovery_structure', 'review_status'];
}

function editableRowColumns(kind: DealAnalysisKind) {
  if (kind === 'rent-roll') {
    return ['suite', 'tenant_name', 'rentable_area', 'base_rent_monthly', 'lease_expiration_date'];
  }
  if (kind === 'operating-statement') {
    return ['line_item', 'normalized_category', 'amount', 'normalized_amount'];
  }
  return ['suite', 'tenant_name', 'expiration_date', 'recovery_structure'];
}

interface DealWorkspaceData {
  detail: DealDetail;
  documents: DealDocument[];
  variances: DealVariance[];
  issues: DiligenceIssue[];
  underwritingRuns: UnderwritingRun[];
  decisionPackages: DecisionPackage[];
}

export function Workflows() {
  const workspaceId = useWorkspacesStore((state) => state.currentWorkspaceId);
  const currentUserId = useAuthStore((state) => state.user?.user_id);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [selectedData, setSelectedData] = useState<DealWorkspaceData | null>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | DealStatus>('all');
  const [view, setView] = useState<DealView>('overview');
  const [analysisView, setAnalysisView] = useState<AnalysisView>('rent-roll');
  const [tableRows, setTableRows] = useState<CreTableRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isLoadingTable, setIsLoadingTable] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!workspaceId) return;
    let mounted = true;
    setIsLoading(true);
    setError(null);
    creApi
      .listDeals(workspaceId)
      .then(({ deals: rows }) => {
        if (!mounted) return;
        setDeals(rows);
        const requestedDealId = sessionStorage.getItem('cyrenza:selected-deal');
        if (requestedDealId && rows.some((deal) => deal.deal_id === requestedDealId)) {
          setSelectedDealId(requestedDealId);
          sessionStorage.removeItem('cyrenza:selected-deal');
        }
      })
      .catch(() => {
        if (mounted) setError('Deals could not be loaded.');
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [workspaceId]);

  useEffect(() => {
    if (!selectedDealId) {
      setSelectedData(null);
      return;
    }
    let mounted = true;
    setIsLoadingDetail(true);
    setError(null);
    Promise.all([
      creApi.getDeal(selectedDealId),
      creApi.listDocuments(selectedDealId),
      creApi.listVariances(selectedDealId),
      creApi.listDiligenceIssues(selectedDealId),
      creApi.listUnderwritingRuns(selectedDealId),
      creApi.listDecisionPackages(selectedDealId),
    ])
      .then(([detail, documents, variances, issues, runs, packages]) => {
        if (!mounted) return;
        setSelectedData({
          detail,
          documents: documents.documents,
          variances: variances.variances,
          issues: issues.issues,
          underwritingRuns: runs.runs,
          decisionPackages: packages.packages,
        });
      })
      .catch(() => {
        if (mounted) setError('This Deal could not be loaded.');
      })
      .finally(() => {
        if (mounted) setIsLoadingDetail(false);
      });
    return () => {
      mounted = false;
    };
  }, [selectedDealId]);

  useEffect(() => {
    if (!selectedDealId || !['rent-roll', 'operating-statement', 'leases'].includes(analysisView)) {
      setTableRows([]);
      return;
    }
    let mounted = true;
    setIsLoadingTable(true);
    creApi
      .listTable(selectedDealId, analysisView as DealAnalysisKind)
      .then(({ rows }) => {
        if (mounted) setTableRows(rows);
      })
      .catch(() => {
        if (mounted) setTableRows([]);
      })
      .finally(() => {
        if (mounted) setIsLoadingTable(false);
      });
    return () => {
      mounted = false;
    };
  }, [analysisView, selectedDealId]);

  const filteredDeals = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return deals.filter((deal) => {
      if (status !== 'all' && deal.status !== status) return false;
      return !normalized
        || deal.name.toLowerCase().includes(normalized)
        || deal.deal_code?.toLowerCase().includes(normalized);
    });
  }, [deals, query, status]);
  const hasNoActiveDeals = deals.length > 0
    && filteredDeals.length === 0
    && !query.trim()
    && status === 'active';

  const openAssistant = (files?: File[]) => {
    window.dispatchEvent(new CustomEvent('cyrenza:open-assistant', {
      detail: {
        ...(selectedDealId ? { dealId: selectedDealId } : {}),
        ...(files?.length ? { files } : {}),
      },
    }));
  };

  const reviewRow = async (
    rowId: string,
    reviewStatus: ReviewStatus = 'approved',
    changes: Record<string, unknown> = {},
  ) => {
    if (!selectedDealId || !['rent-roll', 'operating-statement', 'leases'].includes(analysisView)) return;
    const { row } = await creApi.reviewTableRow(
      selectedDealId,
      analysisView as DealAnalysisKind,
      rowId,
      reviewStatus,
      changes,
    );
    setTableRows((current) => current.map((item) => item.id === rowId ? row : item));
  };

  const reviewRows = async (rowIds: string[], reviewStatus: ReviewStatus) => {
    if (!selectedDealId || !['rent-roll', 'operating-statement', 'leases'].includes(analysisView)) return;
    const response = await creApi.reviewTableRows(
      selectedDealId,
      analysisView as DealAnalysisKind,
      rowIds,
      reviewStatus,
    );
    const replacements = new Map(response.rows.map((row) => [row.id, row]));
    setTableRows((current) => current.map((row) => replacements.get(row.id) || row));
  };

  const openEvidence = async (vaultFileId: string) => {
    const preview = window.open('', '_blank');
    const blob = await vaultApi.downloadFile(vaultFileId);
    const url = URL.createObjectURL(blob);
    if (preview) {
      preview.opener = null;
      preview.location.href = url;
    } else {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const resolveVariance = async (
    varianceId: string,
    status: 'resolved' | 'dismissed',
    resolution: string,
  ) => {
    if (!selectedDealId) return;
    const { variance } = await creApi.resolveVariance(
      selectedDealId, varianceId, status, resolution,
    );
    setSelectedData((current) => current ? {
      ...current,
      variances: current.variances.map((item) => (
        item.variance_id === varianceId ? variance : item
      )),
    } : current);
  };

  const updateIssue = async (
    issueId: string,
    status: DiligenceIssue['status'],
    resolution?: string,
  ) => {
    if (!selectedDealId) return;
    const { issue } = await creApi.updateDiligenceIssue(
      selectedDealId, issueId, { status, resolution },
    );
    setSelectedData((current) => current ? {
      ...current,
      issues: current.issues.map((item) => item.issue_id === issueId ? issue : item),
    } : current);
  };

  const addUnderwritingRun = (run: UnderwritingRun) => {
    setSelectedData((current) => current ? {
      ...current,
      underwritingRuns: [run, ...current.underwritingRuns],
    } : current);
  };

  const addDecisionPackage = (item: DecisionPackage) => {
    setSelectedData((current) => current ? {
      ...current,
      decisionPackages: [item, ...current.decisionPackages],
    } : current);
  };

  if (selectedDealId) {
    const deal = selectedData?.detail.deal;
    const property = selectedData?.detail.property;
    const summary = selectedData?.detail.summary;
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() => {
                  setSelectedDealId(null);
                  setView('overview');
                }}
                className="mb-4 flex items-center gap-1.5 text-sm font-normal tracking-[-0.025em] text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Deals
              </button>
              <h1 className="text-2xl font-normal tracking-[-0.025em] text-foreground">
                {deal?.name || 'Deal'}
              </h1>
              <p className="mt-1 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                {deal ? STAGE_LABELS[deal.stage] : 'Loading'}
                {property?.address.city ? ` · ${property.address.city}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAssistant()}
              className="flex items-center gap-1.5 bg-muted px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <MessageSquare className="h-4 w-4" />
              Ask Cyrenza
            </button>
          </div>

          <div className="mb-7 flex gap-2 border-b border-border">
            {DEAL_VIEWS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`border-b-2 px-4 py-2 text-sm font-normal tracking-[-0.025em] transition-colors ${
                  view === item.id
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {isLoadingDetail && !selectedData ? (
            <LoadingRows />
          ) : error && !selectedData ? (
            <EmptyState title="Deal unavailable" description={error} />
          ) : view === 'overview' ? (
            <DealOverview data={selectedData} />
          ) : view === 'documents' ? (
            <DocumentsTable documents={selectedData?.documents || []} />
          ) : view === 'analysis' ? (
            <div>
              <div className="mb-6 flex flex-wrap gap-1 border-b border-border">
                {ANALYSIS_VIEWS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAnalysisView(item.id)}
                    className={`px-3 py-2 text-xs font-normal tracking-[-0.025em] transition-colors ${
                      analysisView === item.id
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              {analysisView === 'reconciliation' ? (
                <VariancesTable
                  variances={selectedData?.variances || []}
                  onResolve={resolveVariance}
                />
              ) : analysisView === 'diligence' ? (
                <DiligenceRegister
                  issues={selectedData?.issues || []}
                  onUpdate={updateIssue}
                  onOpenEvidence={openEvidence}
                />
              ) : analysisView === 'underwriting' ? (
                <UnderwritingRuns
                  dealId={selectedDealId}
                  runs={selectedData?.underwritingRuns || []}
                  currency={deal?.currency}
                  onCreated={addUnderwritingRun}
                />
              ) : (
                <ReviewTable
                  kind={analysisView}
                  rows={tableRows}
                  documents={selectedData?.documents || []}
                  isLoading={isLoadingTable}
                  onReview={reviewRow}
                  onBulkReview={reviewRows}
                  onOpenEvidence={openEvidence}
                />
              )}
            </div>
          ) : (
            <DecisionView
              dealId={selectedDealId}
              packages={selectedData?.decisionPackages || []}
              runs={selectedData?.underwritingRuns || []}
              currentUserId={currentUserId}
              onCreated={addDecisionPackage}
            />
          )}

          {summary && view !== 'overview' && (
            <p className="mt-8 border-t border-border pt-4 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {summary.document_count} documents · {summary.open_variance_count} open variances
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Active transactions, underwriting progress, and decision records.
        </p>

        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a deal"
              aria-label="Find a deal"
              className="w-full border-0 bg-muted py-2 pl-9 pr-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as 'all' | DealStatus)}
            >
              <SelectTrigger
                aria-label="Filter deals by status"
                className="h-8 w-[136px] rounded-md border-0 bg-muted px-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground shadow-none hover:text-foreground"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border">
                <SelectItem value="all" className="text-xs tracking-[-0.025em]">
                  All statuses
                </SelectItem>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <SelectItem
                    key={value}
                    value={value}
                    className="text-xs tracking-[-0.025em]"
                  >
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              onClick={() => openAssistant()}
              className="flex items-center gap-1.5 bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              New deal
            </button>
          </div>
        </div>

        {!workspaceId ? (
          <EmptyState title="No workspace selected" description="Select a workspace to view its Deals." />
        ) : isLoading ? (
          <LoadingRows />
        ) : error ? (
          <EmptyState title="Deals unavailable" description={error} />
        ) : filteredDeals.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="h-6 w-6" />}
            title={hasNoActiveDeals ? 'No active Deals' : 'No Deals match these filters'}
            description={hasNoActiveDeals
              ? 'Your completed and archived transactions remain available.'
              : 'Clear the current search and status filter to view all Deals.'}
            action={(
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatus(hasNoActiveDeals ? 'completed' : 'all');
                }}
                className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90"
              >
                {hasNoActiveDeals ? 'View completed Deals' : 'Clear filters'}
              </button>
            )}
          />
        ) : (
          <div className="overflow-x-auto border-t border-border">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  <th className="px-3 py-2.5 font-normal">Deal</th>
                  <th className="px-3 py-2.5 font-normal">Type</th>
                  <th className="px-3 py-2.5 font-normal">Stage</th>
                  <th className="px-3 py-2.5 font-normal">Status</th>
                  <th className="px-3 py-2.5 font-normal">Target price</th>
                  <th className="px-3 py-2.5 font-normal">Target close</th>
                  <th className="px-3 py-2.5 font-normal">Updated</th>
                  <th className="w-10 px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {filteredDeals.map((deal) => (
                  <tr
                    key={deal.deal_id}
                    onClick={() => setSelectedDealId(deal.deal_id)}
                    className="cursor-pointer border-b border-border text-sm font-normal tracking-[-0.025em] transition-colors hover:bg-muted/50"
                  >
                    <td className="px-3 py-3.5 text-foreground">
                      <span>{deal.name}</span>
                      {deal.deal_code && (
                        <span className="ml-2 text-xs text-muted-foreground">{deal.deal_code}</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-muted-foreground">{titleCase(deal.deal_type)}</td>
                    <td className="px-3 py-3.5 text-foreground">{STAGE_LABELS[deal.stage]}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{STATUS_LABELS[deal.status]}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{formatMoney(deal.target_price, deal.currency)}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{formatDate(deal.target_close_date)}</td>
                    <td className="px-3 py-3.5 text-muted-foreground">{formatDate(deal.updated_at)}</td>
                    <td className="px-3 py-3.5"><ChevronRight className="h-4 w-4 text-muted-foreground" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingRows() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

function DealOverview({ data }: { data: DealWorkspaceData | null }) {
  if (!data) return null;
  const { deal, property, summary } = data.detail;
  const openIssues = data.issues.filter((issue) => !['resolved', 'dismissed'].includes(issue.status));
  const latestRun = data.underwritingRuns[0];
  return (
    <div className="grid gap-9 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-8">
        <section>
          <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Property</p>
          <div className="mt-3 grid border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
            <Metric label="Asset class" value={property ? titleCase(property.asset_class) : '—'} />
            <Metric label="Location" value={property?.address.city || property?.address.region || '—'} />
            <Metric
              label="Area"
              value={property?.gross_leasable_area
                ? `${formatValue(property.gross_leasable_area)} ${property.area_unit || ''}`
                : '—'}
            />
          </div>
        </section>
        <section>
          <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Transaction</p>
          <div className="mt-3 grid border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
            <Metric label="Target price" value={formatMoney(deal.target_price, deal.currency)} />
            <Metric label="As of" value={formatDate(deal.as_of_date)} />
            <Metric label="Target close" value={formatDate(deal.target_close_date)} />
          </div>
        </section>
        <section>
          <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Latest underwriting</p>
          {latestRun ? (
            <div className="mt-3 grid border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
              {Object.entries(latestRun.metrics).slice(0, 3).map(([key, value]) => (
                <Metric key={key} label={titleCase(key)} value={formatValue(value)} />
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm font-normal tracking-[-0.025em] text-muted-foreground">No completed underwriting run.</p>
          )}
        </section>
      </div>
      <aside className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Review position</p>
        <dl className="mt-4 space-y-4">
          <SummaryLine label="Documents" value={summary.document_count} />
          <SummaryLine label="Open variances" value={summary.open_variance_count} />
          <SummaryLine label="Open diligence issues" value={openIssues.length} />
          <SummaryLine label="Decision packages" value={data.decisionPackages.length} />
        </dl>
      </aside>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-4 py-4 first:pl-0 last:pr-0">
      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-normal tracking-[-0.025em] text-foreground">{value}</p>
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm font-normal tracking-[-0.025em]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{value}</dd>
    </div>
  );
}

function DocumentsTable({ documents }: { documents: DealDocument[] }) {
  if (documents.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        title="No Deal documents"
        description="Link Vault files to this Deal to begin extraction and review."
      />
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            {['Document', 'Kind', 'Extraction', 'Review', 'Version', 'Updated'].map((label) => (
              <th key={label} className="px-3 py-2.5 font-normal">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {documents.map((document) => (
            <tr key={document.document_id} className="border-b border-border text-sm font-normal tracking-[-0.025em]">
              <td className="px-3 py-3 text-foreground">{document.filename}</td>
              <td className="px-3 py-3 text-muted-foreground">{titleCase(document.document_kind)}</td>
              <td className="px-3 py-3 text-muted-foreground">{titleCase(document.extraction_status)}</td>
              <td className="px-3 py-3 text-muted-foreground">{titleCase(document.review_status)}</td>
              <td className="px-3 py-3 text-muted-foreground">{document.file_version}</td>
              <td className="px-3 py-3 text-muted-foreground">{formatDate(document.updated_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReviewTable({
  kind,
  rows,
  documents,
  isLoading,
  onReview,
  onBulkReview,
  onOpenEvidence,
}: {
  kind: DealAnalysisKind;
  rows: CreTableRow[];
  documents: DealDocument[];
  isLoading: boolean;
  onReview: (rowId: string, status?: ReviewStatus, changes?: Record<string, unknown>) => Promise<void>;
  onBulkReview: (rowIds: string[], status: ReviewStatus) => Promise<void>;
  onOpenEvidence: (vaultFileId: string) => Promise<void>;
}) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | ReviewStatus>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingRow, setEditingRow] = useState<CreTableRow | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  if (isLoading) return <LoadingRows />;
  if (rows.length === 0) {
    return <EmptyState title={`No ${titleCase(kind)} rows`} description="Extracted and normalized rows will appear here." />;
  }
  const columns = rowColumns(kind);
  const editableColumns = editableRowColumns(kind);
  const documentById = new Map(documents.map((item) => [item.document_id, item]));
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRows = rows.filter((row) => (
    (status === 'all' || row.review_status === status)
    && (!normalizedQuery || editableColumns.some((column) => (
      formatValue(row[column]).toLowerCase().includes(normalizedQuery)
    )))
  ));
  const visibleIds = visibleRows.map((row) => row.id);
  const allVisibleSelected = visibleIds.length > 0
    && visibleIds.every((id) => selectedIds.has(id));
  const toggleAll = () => setSelectedIds((current) => {
    const next = new Set(current);
    if (allVisibleSelected) visibleIds.forEach((id) => next.delete(id));
    else visibleIds.forEach((id) => next.add(id));
    return next;
  });
  const openEditor = (row: CreTableRow) => {
    setEditingRow(row);
    setDraft(Object.fromEntries(editableColumns.map((column) => [
      column,
      row[column] === null || row[column] === undefined ? '' : String(row[column]),
    ])));
  };
  const saveCorrection = async () => {
    if (!editingRow) return;
    setIsSaving(true);
    try {
      await onReview(editingRow.id, 'corrected', draft);
      setEditingRow(null);
    } finally {
      setIsSaving(false);
    }
  };
  const approveSelected = async () => {
    setIsSaving(true);
    try {
      await onBulkReview([...selectedIds], 'approved');
      setSelectedIds(new Set());
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Find in ${titleCase(kind)}`}
              className="h-8 w-full bg-muted pl-8 pr-3 text-xs font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
            className="h-8 bg-muted px-2.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground outline-none"
          >
            <option value="all">All review states</option>
            <option value="unreviewed">Unreviewed</option>
            <option value="approved">Approved</option>
            <option value="corrected">Corrected</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{visibleRows.length} rows</span>
          {selectedIds.size > 0 && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void approveSelected()}
              className="bg-foreground px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
            >
              Approve {selectedIds.size}
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto border-t border-border">
        <table className="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              <th className="w-10 px-3 py-2.5">
                <input type="checkbox" aria-label="Select visible rows" checked={allVisibleSelected} onChange={toggleAll} />
              </th>
              {columns.map((column) => (
                <th key={column} className="px-3 py-2.5 font-normal">{titleCase(column)}</th>
              ))}
              <th className="px-3 py-2.5 font-normal">Evidence</th>
              <th className="w-20 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const document = documentById.get(String(row.deal_document_id || ''));
              return (
                <tr key={row.id} className="border-b border-border text-sm font-normal tracking-[-0.025em]">
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select row ${row.id}`}
                      checked={selectedIds.has(row.id)}
                      onChange={() => setSelectedIds((current) => {
                        const next = new Set(current);
                        if (next.has(row.id)) next.delete(row.id);
                        else next.add(row.id);
                        return next;
                      })}
                    />
                  </td>
                  {columns.map((column) => (
                    <td key={column} className={column === 'review_status' ? 'px-3 py-3 text-foreground' : 'px-3 py-3 text-muted-foreground'}>
                      {formatValue(row[column])}
                    </td>
                  ))}
                  <td className="px-3 py-3">
                    {document ? (
                      <button
                        type="button"
                        onClick={() => void onOpenEvidence(document.vault_file_id)}
                        className="inline-flex items-center gap-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground"
                      >
                        {evidenceLabel({ filename: document.filename, ...row.source_locator })}
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    ) : '—'}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <button type="button" title="Correct row" onClick={() => openEditor(row)}>
                        <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                      {row.review_status !== 'approved' && (
                        <button type="button" title="Approve row" onClick={() => void onReview(row.id)}>
                          <Check className="h-4 w-4 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {visibleRows.length === 0 && (
        <p className="border-b border-border py-12 text-center text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          No rows match this review.
        </p>
      )}
      {editingRow && (
        <section className="mt-5 border-y border-border py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">Correct row</h3>
              <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                The corrected value remains linked to its original source.
              </p>
            </div>
            <button type="button" onClick={() => setEditingRow(null)} title="Close correction">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {editableColumns.map((column) => (
              <label key={column} className="space-y-1">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{titleCase(column)}</span>
                <input
                  value={draft[column] || ''}
                  onChange={(event) => setDraft((current) => ({ ...current, [column]: event.target.value }))}
                  className="h-9 w-full bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none"
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void saveCorrection()}
              className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
            >
              {isSaving ? 'Saving...' : 'Save correction'}
            </button>
            <button type="button" onClick={() => setEditingRow(null)} className="px-3 py-2 text-xs text-muted-foreground">
              Cancel
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function VariancesTable({
  variances,
  onResolve,
}: {
  variances: DealVariance[];
  onResolve: (
    varianceId: string,
    status: 'resolved' | 'dismissed',
    resolution: string,
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<'all' | DealVariance['status']>('open');
  const [selected, setSelected] = useState<DealVariance | null>(null);
  const [resolution, setResolution] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const visible = variances.filter((item) => status === 'all' || item.status === status);
  if (variances.length === 0) {
    return <EmptyState title="No reconciliation variances" description="Document differences will appear here." />;
  }
  const save = async (nextStatus: 'resolved' | 'dismissed') => {
    if (!selected || resolution.trim().length < 3) return;
    setIsSaving(true);
    try {
      await onResolve(selected.variance_id, nextStatus, resolution.trim());
      setSelected(null);
      setResolution('');
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as typeof status)}
          className="h-8 bg-muted px-2.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground outline-none"
        >
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All</option>
        </select>
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{visible.length} variances</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {['Field', 'Source A', 'Source B', 'Difference', 'Impact', 'Materiality', 'Status'].map((label) => (
                <th key={label} className="px-3 py-2.5 font-normal">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((variance) => (
              <tr
                key={variance.variance_id}
                onClick={() => {
                  setSelected(variance);
                  setResolution(variance.resolution || '');
                }}
                className="cursor-pointer border-b border-border text-sm font-normal tracking-[-0.025em] hover:bg-muted/40"
              >
                <td className="px-3 py-3 text-foreground">{titleCase(variance.canonical_key || variance.category)}</td>
                <td className="px-3 py-3 text-muted-foreground">{formatValue(variance.left.value)}</td>
                <td className="px-3 py-3 text-muted-foreground">{formatValue(variance.right.value)}</td>
                <td className="px-3 py-3 text-muted-foreground">{formatValue(variance.difference_amount || variance.difference_percent)}</td>
                <td className="px-3 py-3 text-muted-foreground">{formatMoney(variance.financial_impact, variance.currency || 'ZAR')}</td>
                <td className="px-3 py-3 text-foreground">{titleCase(variance.materiality)}</td>
                <td className="px-3 py-3 text-muted-foreground">{titleCase(variance.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <section className="mt-5 border-y border-border py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {titleCase(selected.canonical_key || selected.category)}
              </h3>
              <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Record the controlling source and conclusion.
              </p>
            </div>
            <button type="button" onClick={() => setSelected(null)} title="Close variance">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <textarea
            value={resolution}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="Resolution note"
            className="mt-4 min-h-20 w-full max-w-2xl resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
          />
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('resolved')}
              className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
            >
              Resolve
            </button>
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('dismissed')}
              className="bg-muted px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground disabled:opacity-40"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function DiligenceRegister({
  issues,
  onUpdate,
  onOpenEvidence,
}: {
  issues: DiligenceIssue[];
  onUpdate: (
    issueId: string,
    status: DiligenceIssue['status'],
    resolution?: string,
  ) => Promise<void>;
  onOpenEvidence: (vaultFileId: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<'all' | DiligenceIssue['status']>('open');
  const [severity, setSeverity] = useState<'all' | DiligenceIssue['severity']>('all');
  const [selected, setSelected] = useState<DiligenceIssue | null>(null);
  const [resolution, setResolution] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const visible = issues.filter((issue) => (
    (status === 'all' || issue.status === status)
    && (severity === 'all' || issue.severity === severity)
  ));
  if (issues.length === 0) {
    return <EmptyState title="No diligence issues" description="Material variances and review findings will populate this register." />;
  }
  const save = async (nextStatus: DiligenceIssue['status']) => {
    if (!selected) return;
    if (['resolved', 'dismissed'].includes(nextStatus) && resolution.trim().length < 3) return;
    setIsSaving(true);
    try {
      await onUpdate(selected.issue_id, nextStatus, resolution.trim() || undefined);
      setSelected(null);
      setResolution('');
    } finally {
      setIsSaving(false);
    }
  };
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
            className="h-8 bg-muted px-2.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground outline-none"
          >
            <option value="open">Open</option>
            <option value="in_review">In review</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
            <option value="all">All</option>
          </select>
          <select
            value={severity}
            onChange={(event) => setSeverity(event.target.value as typeof severity)}
            className="h-8 bg-muted px-2.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground outline-none"
          >
            <option value="all">All severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{visible.length} issues</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {['Issue', 'Category', 'Severity', 'Status', 'Impact', 'Due'].map((label) => (
                <th key={label} className="px-3 py-2.5 font-normal">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((issue) => (
              <tr
                key={issue.issue_id}
                onClick={() => {
                  setSelected(issue);
                  setResolution(issue.resolution || '');
                }}
                className="cursor-pointer border-b border-border align-top text-sm font-normal tracking-[-0.025em] hover:bg-muted/40"
              >
                <td className="max-w-72 px-3 py-3 text-foreground">
                  <p>{issue.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{issue.description}</p>
                </td>
                <td className="px-3 py-3 text-muted-foreground">{titleCase(issue.category)}</td>
                <td className="px-3 py-3 text-foreground">{titleCase(issue.severity)}</td>
                <td className="px-3 py-3 text-muted-foreground">{titleCase(issue.status)}</td>
                <td className="max-w-56 px-3 py-3 text-muted-foreground">{issue.impact || '—'}</td>
                <td className="px-3 py-3 text-muted-foreground">{formatDate(issue.due_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <section className="mt-5 border-y border-border py-5">
          <div className="flex items-start justify-between gap-4">
            <div className="max-w-3xl">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">{selected.title}</h3>
              </div>
              <p className="mt-3 text-sm font-normal leading-relaxed tracking-[-0.025em] text-foreground">{selected.description}</p>
              {selected.recommendation && (
                <p className="mt-2 text-xs font-normal leading-relaxed tracking-[-0.025em] text-muted-foreground">{selected.recommendation}</p>
              )}
            </div>
            <button type="button" onClick={() => setSelected(null)} title="Close issue">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {selected.evidence.map((item, index) => {
              const fileId = item.vault_file_id;
              const locator = (item.source_locator || {}) as Record<string, unknown>;
              if (typeof fileId !== 'string') return null;
              return (
                <button
                  key={`${fileId}-${index}`}
                  type="button"
                  onClick={() => void onOpenEvidence(fileId)}
                  className="inline-flex items-center gap-1 bg-muted px-2.5 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground"
                >
                  {titleCase(String(item.document_kind || item.record_type || 'Source'))}
                  {Object.keys(locator).length ? ` · ${evidenceLabel(locator)}` : ''}
                  <ExternalLink className="h-3 w-3" />
                </button>
              );
            })}
          </div>
          <textarea
            value={resolution}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="Resolution note"
            className="mt-4 min-h-20 w-full max-w-2xl resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void save('in_review')}
              className="bg-muted px-3 py-2 text-xs font-normal tracking-[-0.025em] text-foreground disabled:opacity-40"
            >
              Mark in review
            </button>
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('resolved')}
              className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
            >
              Resolve
            </button>
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('dismissed')}
              className="px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground disabled:opacity-40"
            >
              Dismiss
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function UnderwritingRuns({
  dealId,
  runs,
  currency,
  onCreated,
}: {
  dealId: string;
  runs: UnderwritingRun[];
  currency?: string;
  onCreated: (run: UnderwritingRun) => void;
}) {
  const [openingRunId, setOpeningRunId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [capRate, setCapRate] = useState('8.5');
  const [annualRate, setAnnualRate] = useState('11.5');
  const [maxLtv, setMaxLtv] = useState('60');
  const [isRunning, setIsRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);

  const openModel = async (run: UnderwritingRun) => {
    if (!run.model_artifact_id) return;
    setOpeningRunId(run.run_id);
    try {
      const detail = await creApi.getUnderwritingRun(dealId, run.run_id);
      if (detail.artifact?.download_url) {
        window.open(detail.artifact.download_url, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setOpeningRunId(null);
    }
  };

  const createRun = async () => {
    setIsRunning(true);
    setRunError(null);
    try {
      const response = await creApi.createUnderwritingRun(dealId, {
        cap_rate: Number(capRate) / 100,
        annual_rate: Number(annualRate) / 100,
        max_ltv: Number(maxLtv) / 100,
        amort_years: 20,
        downside_rent_delta: 0.05,
        downside_vacancy_delta: 0.05,
        downside_opex_delta: 0.10,
        downside_cap_delta: 0.01,
      });
      onCreated(response.run);
      setShowForm(false);
    } catch {
      setRunError('Underwriting is not ready. Resolve material variances and blocking diligence issues first.');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Acquisition underwriting</h2>
          <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Runs only against the current reviewed Deal data.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-1.5 bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background"
          >
            <Play className="h-3.5 w-3.5" />
            Run underwriting
          </button>
        )}
      </div>
      {showForm && (
        <section className="border-b border-border pb-5">
          <div className="grid max-w-2xl gap-3 sm:grid-cols-3">
            {[
              ['Going-in cap rate (%)', capRate, setCapRate],
              ['Debt rate (%)', annualRate, setAnnualRate],
              ['Maximum LTV (%)', maxLtv, setMaxLtv],
            ].map(([label, value, setter]) => (
              <label key={String(label)} className="space-y-1">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{String(label)}</span>
                <input
                  inputMode="decimal"
                  value={String(value)}
                  onChange={(event) => (setter as (next: string) => void)(event.target.value)}
                  className="h-9 w-full bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none"
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={() => void createRun()}
              className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
            >
              {isRunning ? 'Running...' : 'Run base and downside cases'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-3 py-2 text-xs text-muted-foreground">
              Cancel
            </button>
          </div>
          {runError && <p className="mt-3 text-xs text-red-600">{runError}</p>}
        </section>
      )}
      {runs.length === 0 && !showForm && (
        <p className="py-10 text-center text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          No underwriting run yet.
        </p>
      )}
      {runs.map((run) => (
        <section key={run.run_id} className="border-y border-border py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground">{titleCase(run.status)}</p>
              <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">{formatDate(run.created_at)}</p>
            </div>
            {run.model_artifact_id && (
              <button
                type="button"
                onClick={() => void openModel(run)}
                className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground"
              >
                {openingRunId === run.run_id ? 'Opening...' : 'Open XLSX model'}
              </button>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            {Object.entries(run.metrics).slice(0, 8).map(([key, value]) => (
              <div key={key}>
                <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{titleCase(key)}</p>
                <p className="mt-1 text-sm font-normal tracking-[-0.025em] text-foreground">
                  {key.includes('price') || key.includes('noi')
                    ? formatMoney(value as string | number, currency)
                    : formatValue(value)}
                </p>
              </div>
            ))}
          </div>
          {run.warnings.length > 0 && (
            <p className="mt-4 text-xs font-normal tracking-[-0.025em] text-muted-foreground">{run.warnings.join(' · ')}</p>
          )}
        </section>
      ))}
    </div>
  );
}

function DecisionView({
  dealId,
  packages,
  runs,
  currentUserId,
  onCreated,
}: {
  dealId: string;
  packages: DecisionPackage[];
  runs: UnderwritingRun[];
  currentUserId?: string;
  onCreated: (item: DecisionPackage) => void;
}) {
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [recommendation, setRecommendation] = useState<'approve' | 'decline' | 'conditional'>('approve');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [investmentThesis, setInvestmentThesis] = useState('');
  const [keyRisk, setKeyRisk] = useState('');
  const [mitigant, setMitigant] = useState('');
  const [isCreatingPackage, setIsCreatingPackage] = useState(false);
  const [packageError, setPackageError] = useState<string | null>(null);
  const [packageDetail, setPackageDetail] = useState<{
    package: DecisionPackage;
    checkpoints: ApprovalCheckpoint[];
    decision: InvestmentDecision | null;
  } | null>(null);
  const [checkpointNote, setCheckpointNote] = useState('');
  const [finalRationale, setFinalRationale] = useState('');
  const [showOutcome, setShowOutcome] = useState(false);
  const [summary, setSummary] = useState('');
  const [status, setStatus] = useState<'on_plan' | 'outperforming' | 'underperforming' | 'realized'>('on_plan');
  const [actualNoi, setActualNoi] = useState('');
  const [actualValue, setActualValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const latestRun = runs.find((run) => run.status === 'completed');

  useEffect(() => {
    const latestPackage = packages[0];
    if (!latestPackage) {
      setPackageDetail(null);
      return;
    }
    let mounted = true;
    creApi.getDecisionPackage(dealId, latestPackage.package_id)
      .then((detail) => {
        if (mounted) setPackageDetail(detail);
      })
      .catch(() => {
        if (mounted) setPackageDetail(null);
      });
    return () => {
      mounted = false;
    };
  }, [dealId, packages]);

  const createPackage = async () => {
    if (!latestRun || !currentUserId) return;
    setIsCreatingPackage(true);
    setPackageError(null);
    try {
      const response = await creApi.createDecisionPackage(dealId, {
        underwriting_run_id: latestRun.run_id,
        recommendation,
        executive_summary: executiveSummary.trim(),
        investment_thesis: [investmentThesis.trim()],
        key_risks: [{
          risk: keyRisk.trim(),
          severity: 'moderate',
          mitigant: mitigant.trim(),
        }],
        checkpoints: [{
          name: 'Investment Committee',
          required_role: 'Committee Member',
          assigned_user_id: currentUserId,
        }],
      });
      onCreated(response.package);
      setShowPackageForm(false);
    } catch {
      setPackageError('The decision package could not be prepared from this underwriting run.');
    } finally {
      setIsCreatingPackage(false);
    }
  };

  const saveOutcome = async () => {
    if (!summary.trim()) return;
    const actualMetrics: Record<string, number> = {};
    if (actualNoi && Number.isFinite(Number(actualNoi))) actualMetrics.noi = Number(actualNoi);
    if (actualValue && Number.isFinite(Number(actualValue))) actualMetrics.value = Number(actualValue);
    setIsSaving(true);
    setMessage(null);
    try {
      await creApi.recordDealOutcome(dealId, {
        summary: summary.trim(),
        status,
        actual_metrics: actualMetrics,
      });
      setMessage('Outcome added to Firm Intelligence.');
      setShowOutcome(false);
      setSummary('');
      setActualNoi('');
      setActualValue('');
    } catch {
      setMessage('The outcome could not be recorded. The Deal must have a final decision.');
    } finally {
      setIsSaving(false);
    }
  };

  const decidePendingCheckpoint = async (
    decision: 'approved' | 'declined',
  ) => {
    const checkpoint = packageDetail?.checkpoints.find((item) => item.status === 'pending');
    if (!packageDetail || !checkpoint || checkpointNote.trim().length < 3) return;
    setIsSaving(true);
    try {
      await creApi.decideCheckpoint(
        dealId,
        packageDetail.package.package_id,
        checkpoint.checkpoint_id,
        { decision, note: checkpointNote.trim() },
      );
      const refreshed = await creApi.getDecisionPackage(
        dealId, packageDetail.package.package_id,
      );
      setPackageDetail(refreshed);
      setCheckpointNote('');
    } finally {
      setIsSaving(false);
    }
  };

  const finalizeDecision = async (
    decision: 'approved' | 'declined',
  ) => {
    if (!packageDetail || finalRationale.trim().length < 10) return;
    setIsSaving(true);
    try {
      await creApi.finalizeDecisionPackage(
        dealId,
        packageDetail.package.package_id,
        { decision, rationale: finalRationale.trim() },
      );
      const refreshed = await creApi.getDecisionPackage(
        dealId, packageDetail.package.package_id,
      );
      setPackageDetail(refreshed);
      setFinalRationale('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-7">
      <section className="border-b border-border pb-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Investment decision</h2>
            <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Prepare the committee record from a completed underwriting run.
            </p>
          </div>
          {!showPackageForm && (
            <button
              type="button"
              disabled={!latestRun || !currentUserId}
              onClick={() => setShowPackageForm(true)}
              className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
            >
              Prepare decision
            </button>
          )}
        </div>
        {!latestRun && (
          <p className="mt-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Complete underwriting before preparing a decision.
          </p>
        )}
        {showPackageForm && (
          <div className="mt-5 max-w-3xl space-y-3">
            <select
              value={recommendation}
              onChange={(event) => setRecommendation(event.target.value as typeof recommendation)}
              className="h-9 bg-muted px-3 text-xs font-normal tracking-[-0.025em] text-foreground outline-none"
            >
              <option value="approve">Recommend approval</option>
              <option value="conditional">Recommend conditional approval</option>
              <option value="decline">Recommend decline</option>
            </select>
            <textarea
              value={executiveSummary}
              onChange={(event) => setExecutiveSummary(event.target.value)}
              placeholder="Executive summary"
              className="min-h-24 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <input
              value={investmentThesis}
              onChange={(event) => setInvestmentThesis(event.target.value)}
              placeholder="Primary investment thesis"
              className="h-9 w-full bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={keyRisk}
                onChange={(event) => setKeyRisk(event.target.value)}
                placeholder="Key risk"
                className="h-9 bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <input
                value={mitigant}
                onChange={(event) => setMitigant(event.target.value)}
                placeholder="Mitigant"
                className="h-9 bg-muted px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={
                  isCreatingPackage
                  || executiveSummary.trim().length < 50
                  || investmentThesis.trim().length < 3
                  || keyRisk.trim().length < 3
                  || mitigant.trim().length < 3
                }
                onClick={() => void createPackage()}
                className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
              >
                {isCreatingPackage ? 'Preparing...' : 'Prepare for committee'}
              </button>
              <button type="button" onClick={() => setShowPackageForm(false)} className="px-3 py-2 text-xs text-muted-foreground">
                Cancel
              </button>
            </div>
            {packageError && <p className="text-xs text-red-600">{packageError}</p>}
          </div>
        )}
      </section>
      {packages.length === 0 && !showPackageForm && (
        <p className="py-8 text-center text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          No decision package yet.
        </p>
      )}
      {packages.map((item) => (
        <section key={item.package_id} className="border-b border-border pb-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">
                {titleCase(item.status)}
              </p>
              <h2 className="mt-2 text-lg font-normal tracking-[-0.025em] text-foreground">
                {titleCase(item.recommendation)}
              </h2>
            </div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {formatDate(item.submitted_at || item.created_at)}
            </p>
          </div>
          <p className="mt-4 max-w-3xl text-sm font-normal leading-relaxed tracking-[-0.025em] text-foreground">
            {item.executive_summary}
          </p>
          {item.conditions.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">Conditions</p>
              <ul className="mt-2 space-y-1 text-sm font-normal tracking-[-0.025em] text-foreground">
                {item.conditions.map((condition) => <li key={condition}>· {condition}</li>)}
              </ul>
            </div>
          )}
        </section>
      ))}
      {packageDetail && !packageDetail.decision && (
        <section className="border-b border-border pb-6">
          <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Committee approval</h2>
          {packageDetail.checkpoints.some((item) => item.status === 'pending') ? (
            <div className="mt-4 max-w-2xl">
              <textarea
                value={checkpointNote}
                onChange={(event) => setCheckpointNote(event.target.value)}
                placeholder="Committee note"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('approved')}
                  className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
                >
                  Approve checkpoint
                </button>
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('declined')}
                  className="bg-muted px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground disabled:opacity-40"
                >
                  Decline
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 max-w-2xl">
              <textarea
                value={finalRationale}
                onChange={(event) => setFinalRationale(event.target.value)}
                placeholder="Final decision rationale"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || isSaving}
                  onClick={() => void finalizeDecision('approved')}
                  className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
                >
                  Final approval
                </button>
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || isSaving}
                  onClick={() => void finalizeDecision('declined')}
                  className="bg-muted px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground disabled:opacity-40"
                >
                  Decline
                </button>
              </div>
            </div>
          )}
        </section>
      )}
      {packages.length > 0 && <section className="border-t border-border pt-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Actual outcome</h2>
            <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Record what happened against the approved case.
            </p>
          </div>
          {!showOutcome && (
            <button
              type="button"
              onClick={() => setShowOutcome(true)}
              className="bg-muted px-3 py-2 text-xs font-normal tracking-[-0.025em] text-foreground hover:bg-accent"
            >
              Record outcome
            </button>
          )}
        </div>
        {showOutcome && (
          <div className="mt-5 max-w-2xl space-y-3">
            <textarea
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="What happened against the approved case?"
              className="min-h-24 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as typeof status)}
                className="h-9 bg-muted px-3 text-xs font-normal tracking-[-0.025em] text-foreground outline-none"
              >
                <option value="on_plan">On plan</option>
                <option value="outperforming">Outperforming</option>
                <option value="underperforming">Underperforming</option>
                <option value="realized">Realized</option>
              </select>
              <input
                inputMode="decimal"
                value={actualNoi}
                onChange={(event) => setActualNoi(event.target.value)}
                placeholder="Actual NOI"
                className="h-9 bg-muted px-3 text-xs font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <input
                inputMode="decimal"
                value={actualValue}
                onChange={(event) => setActualValue(event.target.value)}
                placeholder="Actual value"
                className="h-9 bg-muted px-3 text-xs font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!summary.trim() || isSaving}
                onClick={() => void saveOutcome()}
                className="bg-foreground px-3 py-2 text-xs font-normal tracking-[-0.025em] text-background disabled:opacity-40"
              >
                {isSaving ? 'Saving...' : 'Save outcome'}
              </button>
              <button
                type="button"
                onClick={() => setShowOutcome(false)}
                className="px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        {message && (
          <p className="mt-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground">{message}</p>
        )}
      </section>}
    </div>
  );
}
