import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronsUpDown,
  ChevronRight,
  ExternalLink,
  FileText,
  MoreHorizontal,
  Pencil,
  Play,
  Search,
  X,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  creApi,
  type CreTableResponse,
  type CreTableRow,
  type DealAnalysisKind,
  type DealBriefContract,
  type DealCapabilities,
  type DealDocument,
  type DealListItem,
  type DealReviewSchema,
  type DealReviewSchemaView,
  type DealStatus,
  type DealVariance,
  type DecisionPackage,
  type DiligenceIssue,
  type ReviewStatus,
  type UnderwritingInputField,
  type UnderwritingInputSchema,
  type UnderwritingRun,
  type UnderwritingRunRequest,
  type DecisionPackageDetailContract,
  type OutcomeInputSchemaContract,
} from '@/lib/api/cre';
import { vaultApi } from '@/lib/api/vault';
import { downloadArtifact } from '@/lib/artifact-download';
import { notify } from '@/lib/notify';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import {
  approvalStatusLabel,
  assetClassLabel,
  dealStageLabel,
  dealStatusLabel,
  dealTypeLabel,
  decisionPackageStatusLabel,
  diligenceStatusLabel,
  documentKindLabel,
  extractionStatusLabel,
  formatFinancialValue,
  formatPercentage,
  formatProductDate,
  formatProductNumber,
  productFieldLabel,
  recommendationLabel,
  materialityLabel,
  riskSeverityLabel,
  tableReviewStatusLabel,
  transactionValueLabel,
  underwritingRunStatusLabel,
  underwritingReviewStatusLabel,
  varianceStatusLabel,
  workspaceRoleLabel,
} from '@/lib/product-language';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';
import type { WorkspaceMember } from '@/stores/workspaces/types';
import {
  isDealEnvironment,
  type DealEnvironment,
  type DealRoomHeaderState,
} from './deal-navigation';
import { DealCreate } from './DealCreate';
import { DealTabularReviews } from './DealTabularReviews';
import { DealProductionState } from './DealProductionState';
import { DealComparablePrecedents } from './DealComparablePrecedents';
import { DealProfessionalWork } from './DealProfessionalWork';

type DealView = DealEnvironment;
type DealSortField = 'latest_activity' | 'critical_date' | 'name' | 'target_price';
type DealReviewView = string;

const EMPTY_WORKSPACE_MEMBERS: WorkspaceMember[] = [];
const CORE_REVIEW_TABLES = new Set<DealAnalysisKind>([
  'rent-roll',
  'operating-statement',
  'leases',
]);

function isCoreReviewTable(tableName: string): tableName is DealAnalysisKind {
  return CORE_REVIEW_TABLES.has(tableName as DealAnalysisKind);
}

function normalizeNativeTable(
  response: Awaited<ReturnType<typeof creApi.listNativeReviewTable>>,
): CreTableResponse {
  return {
    deal_id: response.deal_id,
    row_count: response.row_count,
    total: response.total ?? response.row_count,
    offset: response.offset ?? 0,
    limit: response.limit ?? response.row_count,
    has_more: response.has_more ?? false,
    rows: response.rows.map((row) => ({
      ...row,
      id: row.row_id,
    })) as CreTableResponse['rows'],
  };
}
const TABLE_PAGE_SIZE = 100;
const EMPTY_TABLE_PAGE: CreTableResponse = {
  deal_id: '',
  row_count: 0,
  total: 0,
  offset: 0,
  limit: TABLE_PAGE_SIZE,
  has_more: false,
  rows: [],
};

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return formatProductNumber(value);
  if (Array.isArray(value)) {
    return value.map((item) => formatValue(item)).join(', ');
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of ['amount', 'value', 'monthly', 'tenant_name', 'suite']) {
      if (record[key] !== undefined) return formatValue(record[key]);
    }
    return Object.entries(record)
      .map(([key, item]) => `${productFieldLabel(key)}: ${key === 'state' ? approvalStatusLabel(String(item)) : formatValue(item)}`)
      .join(' · ');
  }
  return String(value);
}

function reviewRowValue(row: CreTableRow, key: string): unknown {
  return Object.entries(row).find(([field]) => field === key)?.[1];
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

interface DealWorkspaceData {
  detail: DealBriefContract;
  documents: DealDocument[];
  variances: DealVariance[];
  issues: DiligenceIssue[];
  reviewSchema: DealReviewSchema | null;
  underwritingRuns: UnderwritingRun[];
  underwritingSchema: UnderwritingInputSchema | null;
  decisionPackages: DecisionPackage[];
}

export function Deals({
  dealId,
  onDealRoomHeaderChange,
}: {
  dealId?: string;
  onDealRoomHeaderChange?: (state: DealRoomHeaderState | null) => void;
}) {
  const searchParams = useSearchParams();
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentUserId = useAuthStore((state) => state.user?.user_id);
  const workspaceMembers = useWorkspacesStore((state) => (
    workspaceId ? state.members.get(workspaceId) || EMPTY_WORKSPACE_MEMBERS : EMPTY_WORKSPACE_MEMBERS
  ));
  const fetchWorkspaceMembers = useWorkspacesStore((state) => state.fetchMembers);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [deals, setDeals] = useState<DealListItem[]>([]);
  const [dealListTotal, setDealListTotal] = useState(0);
  const [dealListHasMore, setDealListHasMore] = useState(false);
  const [dealOffset, setDealOffset] = useState(0);
  const [listCapabilities, setListCapabilities] = useState<DealCapabilities | null>(null);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(dealId || null);
  const [selectedData, setSelectedData] = useState<DealWorkspaceData | null>(null);
  const [query, setQuery] = useState('');
  const deferredDealQuery = useDeferredValue(query);
  const [status, setStatus] = useState<'all' | DealStatus>('all');
  const [dealSort, setDealSort] = useState<{ field: DealSortField; order: 'asc' | 'desc' }>({
    field: 'latest_activity',
    order: 'desc',
  });
  const requestedView = searchParams.get('view');
  const routeView: DealView = isDealEnvironment(requestedView) ? requestedView : 'brief';
  const [view, setView] = useState<DealView>(routeView);
  const [reviewView, setReviewView] = useState<DealReviewView>('documents');
  const [tablePage, setTablePage] = useState<CreTableResponse>(EMPTY_TABLE_PAGE);
  const [tableQuery, setTableQuery] = useState('');
  const deferredTableQuery = useDeferredValue(tableQuery);
  const [tableStatus, setTableStatus] = useState<'all' | ReviewStatus>('all');
  const [tableOffset, setTableOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isLoadingTable, setIsLoadingTable] = useState(false);
  const [dealActionId, setDealActionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loadedDealsWorkspaceRef = useRef<string | null>(null);

  useEffect(() => {
    setSelectedDealId(dealId || null);
  }, [dealId]);

  useEffect(() => {
    setView(routeView);
  }, [routeView]);

  useEffect(() => {
    if (!selectedDealId) {
      setBreadcrumbTrail([]);
      return;
    }
    setBreadcrumbTrail([
      { label: selectedData?.detail.deal.name || 'Deal' },
    ]);
  }, [selectedData?.detail.deal.name, selectedDealId, setBreadcrumbTrail]);

  useEffect(() => {
    if (!workspaceId) return;
    void fetchWorkspaceMembers(workspaceId).catch(() => undefined);
  }, [fetchWorkspaceMembers, workspaceId]);

  useEffect(() => {
    if (!workspaceId) return;
    let mounted = true;
    const isInitialWorkspaceLoad = loadedDealsWorkspaceRef.current !== workspaceId;
    if (isInitialWorkspaceLoad) setIsLoading(true);
    setError(null);
    const normalizedQuery = deferredDealQuery.trim();
    creApi
      .listDeals(workspaceId, {
        status: status === 'all' ? undefined : status,
        all_statuses: status === 'all',
        q: normalizedQuery.length >= 2 ? normalizedQuery : undefined,
        sort: dealSort.field,
        order: dealSort.order,
        offset: dealOffset,
        limit: 50,
      })
      .then((response) => {
        if (!mounted) return;
        setDeals(response.deals);
        setDealListTotal(response.total);
        setDealListHasMore(response.has_more);
        setListCapabilities(response.capabilities);
        loadedDealsWorkspaceRef.current = workspaceId;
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
  }, [dealOffset, dealSort.field, dealSort.order, deferredDealQuery, status, workspaceId]);

  const updateDealArchiveStatus = async (deal: DealListItem) => {
    const nextStatus: DealStatus = deal.status === 'archived' ? 'active' : 'archived';
    setDealActionId(deal.deal_id);
    try {
      await creApi.updateDeal(deal.deal_id, { status: nextStatus });
      const remainsVisible = status === 'all' || status === nextStatus;
      setDeals((current) => remainsVisible
        ? current.map((item) => item.deal_id === deal.deal_id ? { ...item, status: nextStatus } : item)
        : current.filter((item) => item.deal_id !== deal.deal_id));
      if (!remainsVisible) setDealListTotal((current) => Math.max(0, current - 1));
      notify.success(nextStatus === 'archived' ? 'Deal archived' : 'Deal restored');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The Deal could not be updated.');
    } finally {
      setDealActionId(null);
    }
  };

  useEffect(() => {
    if (!selectedDealId) {
      setSelectedData(null);
      return;
    }
    let mounted = true;
    setIsLoadingDetail(true);
    setError(null);
    creApi.getDealBrief(selectedDealId)
      .then((detail) => {
        if (!mounted) return;
        setSelectedData({
          detail,
          documents: [],
          variances: [],
          issues: [],
          reviewSchema: null,
          underwritingRuns: [],
          underwritingSchema: null,
          decisionPackages: [],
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
    if (
      !selectedDealId
      || selectedData?.detail.deal.deal_id !== selectedDealId
      || view !== 'review'
    ) return;
    let mounted = true;
    Promise.all([
      creApi.listDocuments(selectedDealId),
      creApi.listVariances(selectedDealId),
      creApi.listDiligenceIssues(selectedDealId),
      creApi.getDealReviewSchema(selectedDealId),
    ]).then(([documents, variances, issues, reviewSchema]) => {
      if (!mounted) return;
      setSelectedData((current) => current ? {
        ...current,
        documents: documents.documents,
        variances: variances.variances,
        issues: issues.issues,
        reviewSchema,
      } : current);
    }).catch(() => {
      if (mounted) setError('Deal Review could not be loaded.');
    });
    return () => { mounted = false; };
  }, [selectedDealId, selectedData?.detail.deal.deal_id, view]);

  useEffect(() => {
    if (
      !selectedDealId
      || selectedData?.detail.deal.deal_id !== selectedDealId
      || (view !== 'analysis' && view !== 'decision')
    ) return;
    let mounted = true;
    Promise.all([
      creApi.listUnderwritingRuns(selectedDealId),
      creApi.getUnderwritingInputSchema(selectedDealId),
      ...(view === 'decision' ? [creApi.listDecisionPackages(selectedDealId)] : []),
    ]).then(([runs, underwritingSchema, packages]) => {
      if (!mounted) return;
      setSelectedData((current) => current ? {
        ...current,
        underwritingRuns: runs.runs,
        underwritingSchema,
        ...(packages ? { decisionPackages: packages.packages } : {}),
      } : current);
    }).catch(() => {
      if (mounted) setError(`${view === 'analysis' ? 'Deal Analysis' : 'Decision'} could not be loaded.`);
    });
    return () => { mounted = false; };
  }, [selectedDealId, selectedData?.detail.deal.deal_id, view]);

  useEffect(() => {
    setTableQuery('');
    setTableStatus('all');
    setTableOffset(0);
  }, [reviewView, selectedDealId]);

  useEffect(() => {
    if (
      selectedData
      && selectedData.reviewSchema
      && reviewView !== 'tabular'
      && !selectedData.reviewSchema.views.some((item) => item.id === reviewView)
    ) {
      setReviewView('documents');
    }
  }, [reviewView, selectedData]);

  const dealRoomWorkAreas = useMemo(
    () => [
      ...(selectedData?.reviewSchema?.views.map(({ id, label }) => ({ id, label }))
        ?? [{ id: 'documents', label: 'Sources' }]),
      { id: 'tabular', label: 'Tabular' },
    ],
    [selectedData?.reviewSchema?.views],
  );

  useEffect(() => {
    if (!selectedDealId) {
      onDealRoomHeaderChange?.(null);
      return;
    }

    onDealRoomHeaderChange?.({
      workAreas: dealRoomWorkAreas,
      activeWorkArea: reviewView,
      onWorkAreaChange: setReviewView,
    });
  }, [dealRoomWorkAreas, onDealRoomHeaderChange, reviewView, selectedDealId]);

  useEffect(() => {
    const schemaView = selectedData?.reviewSchema?.views.find((item) => item.id === reviewView);
    if (!selectedDealId || schemaView?.kind !== 'table') {
      setTablePage(EMPTY_TABLE_PAGE);
      return;
    }
    let mounted = true;
    setIsLoadingTable(true);
    const normalizedQuery = deferredTableQuery.trim();
    const params = {
        review_status: tableStatus === 'all' ? undefined : tableStatus,
        q: normalizedQuery.length >= 2 ? normalizedQuery : undefined,
        offset: tableOffset,
        limit: TABLE_PAGE_SIZE,
      };
    const request = isCoreReviewTable(reviewView)
      ? creApi.listTable(selectedDealId, reviewView, params)
      : creApi.listNativeReviewTable(selectedDealId, reviewView, params).then(normalizeNativeTable);
    request
      .then((response) => {
        if (mounted) setTablePage(response);
      })
      .catch(() => {
        if (mounted) setTablePage(EMPTY_TABLE_PAGE);
      })
      .finally(() => {
        if (mounted) setIsLoadingTable(false);
      });
    return () => {
      mounted = false;
    };
  }, [deferredTableQuery, reviewView, selectedData?.reviewSchema?.views, selectedDealId, tableOffset, tableStatus]);

  const visibleDeals = deals;
  const toggleDealSort = (field: DealSortField) => {
    setDealOffset(0);
    setDealSort((current) => ({
      field,
      order: current.field === field && current.order === 'asc' ? 'desc' : 'asc',
    }));
  };
  const hasNoDeals = dealListTotal === 0 && status === 'all' && !query.trim();
  const hasNoActiveDeals = dealListTotal === 0 && !query.trim() && status === 'active';

  const reviewRow = async (
    rowId: string,
    reviewStatus: ReviewStatus = 'approved',
    changes: Record<string, unknown> = {},
  ) => {
    if (!selectedDealId) return;
    const response = isCoreReviewTable(reviewView)
      ? await creApi.reviewTableRow(selectedDealId, reviewView, rowId, reviewStatus, changes)
      : await creApi.reviewNativeTableRow(selectedDealId, reviewView, rowId, reviewStatus, changes);
    const row = ('row_id' in response.row
      ? { ...response.row, id: String(response.row.row_id) }
      : response.row) as CreTableResponse['rows'][number];
    setTablePage((current) => ({
      ...current,
      rows: current.rows.map((item) => item.id === rowId ? row : item),
    }));
    await refreshDealBrief(selectedDealId);
  };

  const reviewRows = async (rowIds: string[], reviewStatus: ReviewStatus) => {
    if (!selectedDealId || !['approved', 'rejected'].includes(reviewStatus)) return;
    const response = isCoreReviewTable(reviewView)
      ? await creApi.reviewTableRows(selectedDealId, reviewView, rowIds, reviewStatus)
      : await creApi.reviewNativeTableRows(
        selectedDealId,
        reviewView,
        rowIds,
        reviewStatus as 'approved' | 'rejected',
      );
    const normalizedRows = response.rows.map((row) => (
      'row_id' in row ? { ...row, id: String(row.row_id) } : row
    )) as CreTableResponse['rows'];
    const replacements = new Map(normalizedRows.map((row) => [row.id, row]));
    setTablePage((current) => ({
      ...current,
      rows: current.rows.map((row) => replacements.get(row.id) || row),
    }));
    await refreshDealBrief(selectedDealId);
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
    await refreshDealBrief(selectedDealId);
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
    await refreshDealBrief(selectedDealId);
  };

  const addUnderwritingRun = (run: UnderwritingRun) => {
    setSelectedData((current) => current ? {
      ...current,
      underwritingRuns: [run, ...current.underwritingRuns],
    } : current);
    if (selectedDealId) void refreshDealBrief(selectedDealId);
  };

  const updateUnderwritingRun = (run: UnderwritingRun) => {
    setSelectedData((current) => current ? {
      ...current,
      underwritingRuns: current.underwritingRuns.map((item) => (
        item.run_id === run.run_id ? run : item
      )),
    } : current);
    if (selectedDealId) void refreshDealBrief(selectedDealId);
  };

  const addDecisionPackage = (item: DecisionPackage) => {
    setSelectedData((current) => current ? {
      ...current,
      decisionPackages: [item, ...current.decisionPackages],
    } : current);
    if (selectedDealId) void refreshDealBrief(selectedDealId);
  };

  const refreshDealBrief = async (dealIdToRefresh: string) => {
    const detail = await creApi.getDealBrief(dealIdToRefresh);
    setSelectedData((current) => (
      current?.detail.deal.deal_id === dealIdToRefresh
        ? { ...current, detail }
        : current
    ));
  };

  if (selectedDealId) {
    const deal = selectedData?.detail.deal;
    const property = selectedData?.detail.property;
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
            {deal ? dealStageLabel(deal.stage) : 'Loading'}
            {property?.address.city ? ` · ${property.address.city}` : ''}
          </p>

          {isLoadingDetail && !selectedData ? (
            <LoadingRows />
          ) : error && !selectedData ? (
            <EmptyState title="Deal unavailable" description={error} />
          ) : view === 'brief' ? (
            <DealOverview
              data={selectedData}
              onNavigate={(nextView, nextReviewView) => {
                setView(nextView);
                if (nextReviewView) setReviewView(nextReviewView);
                navigateWorkspace(`/deals/${selectedDealId}?view=${nextView}`, { replace: true });
              }}
            />
          ) : view === 'review' ? (
            <div>
              {reviewView === 'tabular' ? (
                workspaceId ? (
                  <DealTabularReviews
                    dealId={selectedDealId}
                    workspaceId={workspaceId}
                    documents={selectedData?.documents || []}
                  />
                ) : (
                  <EmptyState title="Workspace unavailable" description="Select a workspace to use Tabular Reviews." />
                )
              ) : reviewView === 'documents' ? (
                <DocumentsTable documents={selectedData?.documents || []} />
              ) : reviewView === 'reconciliation' ? (
                <VariancesTable
                  variances={selectedData?.variances || []}
                  onResolve={resolveVariance}
                  canResolve={selectedData?.detail.capabilities.can_manage_diligence ?? false}
                />
              ) : reviewView === 'diligence' ? (
                <DiligenceRegister
                  issues={selectedData?.issues || []}
                  onUpdate={updateIssue}
                  onOpenEvidence={openEvidence}
                  canManage={selectedData?.detail.capabilities.can_manage_diligence ?? false}
                />
              ) : (
                <ReviewTable
                  kind={reviewView}
                  schemaView={selectedData?.reviewSchema?.views.find((item) => item.id === reviewView)}
                  page={tablePage}
                  documents={selectedData?.documents || []}
                  isLoading={isLoadingTable}
                  query={tableQuery}
                  status={tableStatus}
                  onQueryChange={(value) => {
                    setTableQuery(value);
                    setTableOffset(0);
                  }}
                  onStatusChange={(value) => {
                    setTableStatus(value);
                    setTableOffset(0);
                  }}
                  onPageChange={setTableOffset}
                  onReview={reviewRow}
                  onBulkReview={reviewRows}
                  onOpenEvidence={openEvidence}
                  canReview={selectedData?.detail.capabilities.can_review_tables ?? false}
                />
              )}
            </div>
          ) : view === 'analysis' ? (
            selectedData?.detail.capabilities.underwriting_engine && selectedData.underwritingSchema ? (
              <UnderwritingRuns
                dealId={selectedDealId}
                runs={selectedData?.underwritingRuns || []}
                schema={selectedData.underwritingSchema}
                currency={deal?.currency || 'ZAR'}
                onCreated={addUnderwritingRun}
                canRun={selectedData?.detail.capabilities.can_run_underwriting ?? false}
                canReview={selectedData?.detail.capabilities.can_review_underwriting ?? false}
                onReviewed={updateUnderwritingRun}
              />
            ) : (
              <EmptyState
                title={`${deal ? dealTypeLabel(deal.deal_type) : 'This Deal'} underwriting is not available yet`}
                description={selectedData?.detail.capabilities.underwriting_unavailable_reason
                  || 'Cyrenza will not apply acquisition calculations to a different CRE transaction type.'}
              />
            )
          ) : (
            <DecisionView
              dealId={selectedDealId}
              packages={selectedData?.decisionPackages || []}
              runs={selectedData?.underwritingRuns || []}
              currentUserId={currentUserId}
              members={workspaceMembers}
              onCreated={addDecisionPackage}
              capabilities={selectedData?.detail.capabilities}
            />
          )}

        </div>
      </div>
    );
  }

  if (
    workspaceId
    && !isLoading
    && !error
    && hasNoDeals
    && listCapabilities?.can_create_deal
  ) {
    return <DealCreate />;
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        <p className="mb-6 text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Active transactions, underwriting progress, and decision records.
        </p>

        <div className="mb-6 flex items-center justify-between gap-4">
          <SearchField
            containerClassName="max-w-sm"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setDealOffset(0);
            }}
            placeholder="Find a deal"
            aria-label="Find a deal"
          />
          <div className="flex items-center gap-2">
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value as 'all' | DealStatus);
                setDealOffset(0);
              }}
            >
              <SelectTrigger
                aria-label="Filter deals by status"
                className="ui-control-copy h-8 w-[136px] rounded-md border-0 bg-muted px-3 text-muted-foreground shadow-none hover:text-foreground"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border">
                <SelectItem value="all">
                  All statuses
                </SelectItem>
                {(['active', 'on_hold', 'completed', 'archived'] as DealStatus[]).map((value) => (
                  <SelectItem
                    key={value}
                    value={value}
                  >
                    {dealStatusLabel(value)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {listCapabilities?.can_create_deal && (
              <button
                type="button"
                onClick={() => navigateWorkspace('/deals/new')}
                className="ui-control-copy h-8 bg-foreground px-3 text-background"
              >
                Create Deal
              </button>
            )}
          </div>
        </div>

        {!workspaceId ? (
          <EmptyState title="No workspace selected" description="Select a workspace to view its Deals." />
        ) : isLoading ? (
          <LoadingRows />
        ) : error ? (
          <EmptyState title="Deals unavailable" description={error} />
        ) : deals.length === 0 ? (
          <EmptyState
            title={hasNoDeals ? 'No Deals in this workspace' : hasNoActiveDeals ? 'No active Deals' : 'No Deals match these filters'}
            description={hasNoDeals
              ? 'You do not currently have permission to create the first Deal.'
              : hasNoActiveDeals
              ? 'Your completed and archived transactions remain available.'
              : 'Clear the current search and status filter to view all Deals.'}
            action={hasNoActiveDeals ? (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setStatus('completed');
                    setDealOffset(0);
                  }}
                  className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90"
                >
                  View completed Deals
                </button>
                {listCapabilities?.can_create_deal && (
                  <button
                    type="button"
                    onClick={() => navigateWorkspace('/deals/new')}
                    className="ui-control-copy bg-muted px-3 py-1.5 text-foreground hover:bg-accent"
                  >
                    New Deal
                  </button>
                )}
              </div>
            ) : !hasNoDeals ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatus('all');
                  setDealOffset(0);
                }}
                className="ui-control-copy bg-foreground px-3 py-1.5 text-background transition-opacity hover:opacity-90"
              >
                Clear filters
              </button>
            ) : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              <div className="grid grid-cols-[minmax(15rem,1.2fr)_minmax(12rem,1fr)_8rem_7rem_8rem_2rem] items-center gap-4 border-b border-border px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                <DealSortButton label="Deal" field="name" sort={dealSort} onSort={toggleDealSort} className="min-w-0 flex-1" />
                <span>Property</span>
                <span>Stage</span>
                <span>Attention</span>
                <DealSortButton label="Activity" field="latest_activity" sort={dealSort} onSort={toggleDealSort} className="justify-start" />
                <span />
              </div>

              <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
                {visibleDeals.map((deal) => (
                  <div key={deal.deal_id} className="grid grid-cols-[minmax(15rem,1.2fr)_minmax(12rem,1fr)_8rem_7rem_8rem_2rem] items-center gap-4 px-3 py-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigateWorkspace(`/deals/${deal.deal_id}?view=brief`)}
                        className="group/open block max-w-full text-left focus:outline-none focus-visible:outline-none"
                      >
                        <span className="block truncate text-sm font-normal tracking-[-0.025em] text-foreground group-hover/open:underline group-hover/open:decoration-border group-hover/open:underline-offset-4">
                          {deal.name}
                        </span>
                      </button>
                    </div>
                    <span className="truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {deal.property?.name || 'Property not set'}
                    </span>
                    <span className="truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground">{dealStageLabel(deal.stage)}</span>
                    <span className={`truncate text-xs font-normal tracking-[-0.025em] ${deal.attention.total > 0 ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {deal.attention.total > 0 ? deal.attention.total : 'Clear'}
                    </span>
                    <span className="truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {formatProductDate(deal.latest_activity_at)}
                    </span>
                    <div className="flex justify-end">
                      {listCapabilities?.can_edit_deal && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              disabled={dealActionId === deal.deal_id}
                              aria-label={`Actions for ${deal.name}`}
                              className="ui-control-copy p-1 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:outline-none disabled:opacity-40"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem onSelect={() => void updateDealArchiveStatus(deal)}>
                              {deal.status === 'archived' ? 'Restore Deal' : 'Archive Deal'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {(dealOffset > 0 || dealListHasMore) && (
                <div className="flex items-center justify-between border-t border-border px-3 py-3 text-xs text-muted-foreground">
                  <span>
                    {dealListTotal === 0 ? '0' : `${dealOffset + 1}–${dealOffset + deals.length}`} of {dealListTotal}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={dealOffset === 0}
                      onClick={() => setDealOffset((current) => Math.max(0, current - 50))}
                      className="ui-control-copy px-2 py-1 disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={!dealListHasMore}
                      onClick={() => setDealOffset((current) => current + 50)}
                      className="ui-control-copy px-2 py-1 disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DealSortButton({
  label,
  field,
  sort,
  onSort,
  className,
}: {
  label: string;
  field: DealSortField;
  sort: { field: DealSortField; order: 'asc' | 'desc' };
  onSort: (field: DealSortField) => void;
  className: string;
}) {
  const isActive = sort.field === field;
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={`group/sort flex items-center transition-colors ${className} ${isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
    >
      <span className="truncate">{label}</span>
      {isActive ? (
        sort.order === 'asc'
          ? <ArrowUp className="ml-0.5 h-3 w-3 shrink-0" />
          : <ArrowDown className="ml-0.5 h-3 w-3 shrink-0" />
      ) : (
        <ChevronsUpDown className="ml-0.5 h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover/sort:opacity-50" />
      )}
    </button>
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

function DealOverview({
  data,
  onNavigate,
}: {
  data: DealWorkspaceData | null;
  onNavigate: (view: DealView, reviewView?: DealReviewView) => void;
}) {
  if (!data) return null;
  const { deal, property, brief } = data.detail;
  const headlineMetrics = Object.entries(brief.headline_metrics);
  const readiness = brief.evidence_readiness;
  const operatingMetrics: Array<[string, string]> = [
    ['Occupancy', brief.operating_snapshot.occupancy == null
      ? '—'
      : formatPercentage(brief.operating_snapshot.occupancy)],
    ['Reported NOI', formatFinancialValue(brief.operating_snapshot.reported_noi, deal.currency)],
    ['Rebuilt NOI', formatFinancialValue(brief.operating_snapshot.rebuilt_noi, deal.currency)],
    ['Area', brief.operating_snapshot.gross_leasable_area === null
      ? '—'
      : `${formatValue(brief.operating_snapshot.gross_leasable_area)} ${brief.operating_snapshot.area_unit || ''}`.trim()],
  ];
  const reviewViewForAction = (code: string): DealReviewView | undefined => {
    if (code.includes('variance')) return 'reconciliation';
    if (code.includes('diligence')) return 'diligence';
    if (code.includes('evidence') || code.includes('source') || code.includes('extraction')) return 'documents';
    return undefined;
  };
  const dealViewForSurface = (
    surface: DealBriefContract['brief']['next_actions'][number]['surface'],
  ): DealView => {
    if (surface === 'analysis') return 'analysis';
    if (surface === 'decision') return 'decision';
    if (surface === 'deal_room' || surface === 'tabular') return 'review';
    return 'brief';
  };

  return (
    <div className="space-y-1">
      <section className="space-y-5 border border-border bg-card p-6">
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <Metric label="Property" value={property?.name || 'Not set'} />
          <Metric label="Asset class" value={property ? assetClassLabel(property.asset_class) : 'Not set'} />
          <Metric label="Location" value={property?.address.city || property?.address.region || 'Not set'} />
          <Metric label="Deal type" value={dealTypeLabel(deal.deal_type)} />
          <Metric label={transactionValueLabel(deal.deal_type)} value={formatFinancialValue(deal.target_price, deal.currency)} />
          <Metric label="Target close" value={formatProductDate(deal.target_close_date)} />
        </div>
        {(headlineMetrics.length > 0 || operatingMetrics.some(([, value]) => value !== '—')) && (
          <div className="grid gap-x-8 gap-y-5 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
            {headlineMetrics.map(([key, value]) => (
              <Metric key={key} label={productFieldLabel(key)} value={formatBriefMetric(key, value, deal.currency)} />
            ))}
            {operatingMetrics.map(([label, value]) => (
              <Metric key={label} label={label} value={value} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 border border-border bg-card p-6">
        <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Investment case</h2>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
          {brief.investment_case || 'The investment or credit case has not been prepared yet.'}
        </p>
        <h3 className="border-t border-border pt-4 text-xs uppercase tracking-[-0.025em] text-muted-foreground">Material risks</h3>
        {brief.material_risks.length > 0 ? (
          <div className="divide-y divide-border border-y border-border">
            {brief.material_risks.slice(0, 5).map((risk, index) => {
              const item = typeof risk === 'object' && risk !== null
                ? risk as Record<string, unknown>
                : { title: String(risk) };
              return (
              <button
                key={String(item.issue_id || item.risk || item.title || index)}
                type="button"
                onClick={() => onNavigate('review', 'diligence')}
                className="group flex w-full items-center gap-4 py-3 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-normal tracking-[-0.025em] text-foreground">
                    {formatValue(item.title || item.risk || risk)}
                  </span>
                  <span className="mt-1 block truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {[item.severity ? riskSeverityLabel(String(item.severity)) : null, item.impact ? formatValue(item.impact) : null]
                      .filter(Boolean).join(' · ') || 'Material Deal risk'}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
              </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
            No material issues are currently open.
          </p>
        )}
      </section>

      <section className="space-y-4 border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Evidence readiness</h2>
          <span className="text-xs text-muted-foreground">{readiness.ready ? 'Ready' : 'Work required'}</span>
        </div>
        <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Documents" value={String(readiness.document_count)} />
          <Metric label="Pending extraction" value={String(readiness.documents_pending_extraction)} />
          <Metric label="Pending review" value={String(readiness.documents_pending_review)} />
          <Metric label="Blocking items" value={String(readiness.open_material_variance_count + readiness.open_blocking_issue_count)} />
        </div>
        {(readiness.missing_evidence.length > 0 || brief.unresolved_assumptions.length > 0) && (
          <div className="grid gap-6 border-t border-border pt-4 md:grid-cols-2">
            <BriefList title="Missing evidence" items={readiness.missing_evidence} />
            <BriefList title="Unresolved assumptions" items={brief.unresolved_assumptions} />
          </div>
        )}
      </section>

      <section className="space-y-4 border border-border bg-card p-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Current position</h2>
            <p className="mt-2 text-sm text-foreground">
              {recommendationLabel(brief.current_recommendation)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{formatValue(brief.approval_position)}</p>
          </div>
          <div>
        <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Next actions</h2>
        {brief.next_actions.length > 0 ? (
          <div className="mt-2 divide-y divide-border border-y border-border">
          {brief.next_actions.map((action) => (
            <button
              key={action.code}
              type="button"
              onClick={() => onNavigate(
                dealViewForSurface(action.surface),
                reviewViewForAction(action.code),
              )}
              className="group flex w-full items-center gap-4 py-3 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-normal tracking-[-0.025em] text-foreground">{action.label}</span>
                {action.blocking && <span className="mt-1 block text-xs text-muted-foreground">Required before the Deal can advance</span>}
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
            </button>
          ))}
        </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No action is currently required.</p>
        )}
          </div>
        </div>
      </section>

      <DealProductionState dealId={deal.deal_id} propertyId={property?.property_id} />
      <DealComparablePrecedents dealId={deal.deal_id} />
    </div>
  );
}

function formatBriefMetric(key: string, value: unknown, currency: string) {
  if (value === null || value === undefined) return '—';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return formatValue(value);
  if (/(noi|price|loan|equity_required|proceeds|cost)/.test(key)) {
    return formatFinancialValue(numeric, currency);
  }
  if (/(rate|irr|ltv|debt_yield|occupancy)/.test(key)) {
    return formatPercentage(numeric);
  }
  return formatProductNumber(numeric, 2);
}

function BriefList({ title, items }: { title: string; items: unknown[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-xs uppercase tracking-[-0.025em] text-muted-foreground">{title}</h3>
      <ul className="mt-2 space-y-1 text-sm text-foreground">
        {items.map((item, index) => {
          const label = title === 'Missing evidence' && typeof item === 'string'
            ? documentKindLabel(item)
            : formatValue(item);
          return <li key={`${label}-${index}`}>{label}</li>;
        })}
      </ul>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-normal tracking-[-0.025em] text-foreground">{value}</p>
    </div>
  );
}

function DocumentsTable({ documents }: { documents: DealDocument[] }) {
  if (documents.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="h-8 w-8 text-muted-foreground" />}
        title="No Deal evidence"
        description="Add evidence to this Deal to begin extraction and review."
      />
    );
  }
  return (
    <Table className="min-w-[760px] text-left">
      <TableHeader>
        <TableRow className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:bg-transparent">
            {['Source', 'Document type', 'Extraction', 'Review', 'Version', 'Updated'].map((label) => (
              <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>
            ))}
        </TableRow>
      </TableHeader>
      <TableBody>
          {documents.map((document) => (
            <TableRow key={document.document_id} className="text-sm font-normal tracking-[-0.025em]">
              <TableCell className="px-3 py-3 text-foreground">{document.filename}</TableCell>
              <TableCell className="px-3 py-3 text-muted-foreground">{documentKindLabel(document.document_kind)}</TableCell>
              <TableCell className="px-3 py-3 text-muted-foreground">{extractionStatusLabel(document.extraction_status)}</TableCell>
              <TableCell className="px-3 py-3 text-muted-foreground">{tableReviewStatusLabel(document.review_status)}</TableCell>
              <TableCell className="px-3 py-3 text-muted-foreground">{document.file_version}</TableCell>
              <TableCell className="px-3 py-3 text-muted-foreground">{formatProductDate(document.updated_at)}</TableCell>
            </TableRow>
          ))}
      </TableBody>
    </Table>
  );
}

function ReviewTable({
  kind,
  schemaView,
  page,
  documents,
  isLoading,
  query,
  status,
  onQueryChange,
  onStatusChange,
  onPageChange,
  onReview,
  onBulkReview,
  onOpenEvidence,
  canReview,
}: {
  kind: string;
  schemaView?: DealReviewSchemaView;
  page: CreTableResponse;
  documents: DealDocument[];
  isLoading: boolean;
  query: string;
  status: 'all' | ReviewStatus;
  onQueryChange: (value: string) => void;
  onStatusChange: (value: 'all' | ReviewStatus) => void;
  onPageChange: (offset: number) => void;
  onReview: (rowId: string, status?: ReviewStatus, changes?: Record<string, unknown>) => Promise<void>;
  onBulkReview: (rowIds: string[], status: ReviewStatus) => Promise<void>;
  onOpenEvidence: (vaultFileId: string) => Promise<void>;
  canReview: boolean;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingRow, setEditingRow] = useState<CreTableRow | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  useEffect(() => {
    setSelectedIds(new Set());
  }, [kind, page.offset, query, status]);
  if (isLoading) return <LoadingRows />;
  if (page.rows.length === 0 && !query && status === 'all') {
    return <EmptyState title={`No ${documentKindLabel(kind.replace(/-/g, '_'))} rows`} description="Extracted and normalised rows will appear here." />;
  }
  const rows = page.rows;
  const columnDefinitions = schemaView?.columns || [];
  const columns = columnDefinitions.map((column) => column.key);
  const editableColumns = columnDefinitions
    .filter((column) => column.editable)
    .map((column) => column.key);
  const columnLabels = new Map(
    columnDefinitions.map((column) => [column.key, column.label]),
  );
  const documentById = new Map(documents.map((item) => [item.document_id, item]));
  const visibleRows = rows;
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
      reviewRowValue(row, column) == null ? '' : String(reviewRowValue(row, column)),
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
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder={`Find in ${documentKindLabel(kind.replace(/-/g, '_'))}`}
              className="h-8 w-full bg-muted pl-8 pr-3 text-xs font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <Select value={status} onValueChange={(value) => onStatusChange(value as typeof status)}>
            <SelectTrigger className="h-8 w-[152px] rounded-md border-0 bg-muted px-3 text-muted-foreground shadow-none focus:ring-0 focus:ring-offset-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border">
              <SelectItem value="all">All review statuses</SelectItem>
              <SelectItem value="unreviewed">Not reviewed</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="corrected">Corrected</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            {page.total === 0 ? '0 rows' : `${page.offset + 1}–${page.offset + page.row_count} of ${page.total}`}
          </span>
          {canReview && selectedIds.size > 0 && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void approveSelected()}
              className="ui-control-copy bg-foreground px-3 py-1.5    text-background disabled:opacity-40"
            >
              Approve {selectedIds.size}
            </button>
          )}
        </div>
      </div>
      <div className="border-t border-border">
        <Table className="min-w-[1040px] text-left">
          <TableHeader>
            <TableRow className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:bg-transparent">
              <TableHead className="h-auto w-10 px-3 py-2.5">
                <input type="checkbox" aria-label="Select visible rows" checked={allVisibleSelected} disabled={!canReview} onChange={toggleAll} />
              </TableHead>
              {columns.map((column) => (
                <TableHead key={column} className="h-auto px-3 py-2.5">{columnLabels.get(column) || productFieldLabel(column)}</TableHead>
              ))}
              <TableHead className="h-auto px-3 py-2.5">Evidence</TableHead>
              <TableHead className="h-auto w-20 px-3 py-2.5" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((row) => {
              const document = documentById.get(String(row.deal_document_id || ''));
              return (
                <TableRow key={row.id} className="text-sm font-normal tracking-[-0.025em]">
                  <TableCell className="px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select row ${row.id}`}
                      checked={selectedIds.has(row.id)}
                      disabled={!canReview}
                      onChange={() => setSelectedIds((current) => {
                        const next = new Set(current);
                        if (next.has(row.id)) next.delete(row.id);
                        else next.add(row.id);
                        return next;
                      })}
                    />
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell key={column} className={column === 'review_status' ? 'px-3 py-3 text-foreground' : 'px-3 py-3 text-muted-foreground'}>
                      {formatValue(reviewRowValue(row, column))}
                    </TableCell>
                  ))}
                  <TableCell className="px-3 py-3">
                    {document ? (
                      <button
                        type="button"
                        onClick={() => void onOpenEvidence(document.vault_file_id)}
                        className="ui-control-copy inline-flex items-center gap-1    text-muted-foreground hover:text-foreground"
                      >
                        {evidenceLabel({ filename: document.filename, ...row.source_locator })}
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    ) : '—'}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {canReview && (
                      <div className="flex items-center gap-2">
                        <button type="button" title="Correct row" onClick={() => openEditor(row)} className="ui-control-copy">
                          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        {row.review_status !== 'approved' && (
                          <button type="button" title="Approve row" onClick={() => void onReview(row.id)} className="ui-control-copy">
                            <Check className="h-4 w-4 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {visibleRows.length === 0 && (
        <p className="border-b border-border py-12 text-center text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          No rows match this review.
        </p>
      )}
      {(page.offset > 0 || page.has_more) && (
        <div className="flex justify-end gap-2 border-b border-border py-3">
          <button
            type="button"
            disabled={page.offset === 0}
            onClick={() => onPageChange(Math.max(0, page.offset - page.limit))}
            className="ui-control-copy px-2 py-1 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={!page.has_more}
            onClick={() => onPageChange(page.offset + page.limit)}
            className="ui-control-copy px-2 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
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
            <button type="button" onClick={() => setEditingRow(null)} title="Close correction" className="ui-control-copy">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {editableColumns.map((column) => (
              <label key={column} className="space-y-1">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{columnLabels.get(column) || productFieldLabel(column)}</span>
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
              className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
            >
              {isSaving ? 'Saving...' : 'Save correction'}
            </button>
            <button type="button" onClick={() => setEditingRow(null)} className="ui-control-copy px-3 py-2  text-muted-foreground">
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
  canResolve,
}: {
  variances: DealVariance[];
  canResolve: boolean;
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
        <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
          <SelectTrigger className="h-8 w-[124px] rounded-md border-0 bg-muted px-3 text-muted-foreground shadow-none focus:ring-0 focus:ring-offset-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="border-border">
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="dismissed">Dismissed</SelectItem>
            <SelectItem value="all">All</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{visible.length} variances</span>
      </div>
      <Table className="min-w-[920px] text-left">
          <TableHeader>
            <TableRow className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:bg-transparent">
              {['Field', 'Source A', 'Source B', 'Difference', 'Impact', 'Materiality', 'Status'].map((label) => (
                <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((variance) => (
              <TableRow
                key={variance.variance_id}
                onClick={() => {
                  setSelected(variance);
                  setResolution(variance.resolution || '');
                }}
                className="cursor-pointer text-sm font-normal tracking-[-0.025em]"
              >
                <TableCell className="px-3 py-3 text-foreground">{productFieldLabel(variance.canonical_key || variance.category)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{formatValue(variance.left.value)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{formatValue(variance.right.value)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{formatValue(variance.difference_amount || variance.difference_percent)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{formatFinancialValue(variance.financial_impact, variance.currency || 'ZAR')}</TableCell>
                <TableCell className="px-3 py-3 text-foreground">{materialityLabel(variance.materiality)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{varianceStatusLabel(variance.status)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
      </Table>
      {selected && (
        <section className="mt-5 border-y border-border py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {productFieldLabel(selected.canonical_key || selected.category)}
              </h3>
              <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Record the controlling source and conclusion.
              </p>
            </div>
            <button type="button" onClick={() => setSelected(null)} title="Close variance" className="ui-control-copy">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <textarea
            value={resolution}
            readOnly={!canResolve}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="Resolution note"
            className="mt-4 min-h-20 w-full max-w-2xl resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
          />
          {canResolve && <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('resolved')}
              className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
            >
              Resolve
            </button>
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('dismissed')}
              className="ui-control-copy bg-muted px-3 py-2    text-muted-foreground disabled:opacity-40"
            >
              Dismiss
            </button>
          </div>}
        </section>
      )}
    </div>
  );
}

function DiligenceRegister({
  issues,
  onUpdate,
  onOpenEvidence,
  canManage,
}: {
  issues: DiligenceIssue[];
  canManage: boolean;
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
          <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
            <SelectTrigger className="h-8 w-[124px] rounded-md border-0 bg-muted px-3 text-muted-foreground shadow-none focus:ring-0 focus:ring-offset-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border">
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="in_review">In review</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
              <SelectItem value="dismissed">Dismissed</SelectItem>
              <SelectItem value="all">All</SelectItem>
            </SelectContent>
          </Select>
          <Select value={severity} onValueChange={(value) => setSeverity(value as typeof severity)}>
            <SelectTrigger className="h-8 w-[140px] rounded-md border-0 bg-muted px-3 text-muted-foreground shadow-none focus:ring-0 focus:ring-offset-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-border">
              <SelectItem value="all">All severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{visible.length} issues</span>
      </div>
      <Table className="min-w-[960px] text-left">
          <TableHeader>
            <TableRow className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:bg-transparent">
              {['Issue', 'Category', 'Severity', 'Status', 'Impact', 'Due'].map((label) => (
                <TableHead key={label} className="h-auto px-3 py-2.5">{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((issue) => (
              <TableRow
                key={issue.issue_id}
                onClick={() => {
                  setSelected(issue);
                  setResolution(issue.resolution || '');
                }}
                className="cursor-pointer align-top text-sm font-normal tracking-[-0.025em]"
              >
                <TableCell className="max-w-72 px-3 py-3 text-foreground">
                  <p>{issue.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{issue.description}</p>
                </TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{productFieldLabel(issue.category, 'Other')}</TableCell>
                <TableCell className="px-3 py-3 text-foreground">{riskSeverityLabel(issue.severity)}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{diligenceStatusLabel(issue.status)}</TableCell>
                <TableCell className="max-w-56 px-3 py-3 text-muted-foreground">{issue.impact || '—'}</TableCell>
                <TableCell className="px-3 py-3 text-muted-foreground">{formatProductDate(issue.due_date)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
      </Table>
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
            <button type="button" onClick={() => setSelected(null)} title="Close issue" className="ui-control-copy">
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
                  className="ui-control-copy inline-flex items-center gap-1 bg-muted px-2.5 py-1.5    text-muted-foreground hover:text-foreground"
                >
                  {item.document_kind ? documentKindLabel(String(item.document_kind)) : 'Source'}
                  {Object.keys(locator).length ? ` · ${evidenceLabel(locator)}` : ''}
                  <ExternalLink className="h-3 w-3" />
                </button>
              );
            })}
          </div>
          <textarea
            value={resolution}
            readOnly={!canManage}
            onChange={(event) => setResolution(event.target.value)}
            placeholder="Resolution note"
            className="mt-4 min-h-20 w-full max-w-2xl resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
          />
          {canManage && <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void save('in_review')}
              className="ui-control-copy bg-muted px-3 py-2    text-foreground disabled:opacity-40"
            >
              Mark in review
            </button>
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('resolved')}
              className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
            >
              Resolve
            </button>
            <button
              type="button"
              disabled={resolution.trim().length < 3 || isSaving}
              onClick={() => void save('dismissed')}
              className="ui-control-copy px-3 py-2    text-muted-foreground disabled:opacity-40"
            >
              Dismiss
            </button>
          </div>}
        </section>
      )}
    </div>
  );
}

function UnderwritingRuns({
  dealId,
  runs,
  schema,
  currency,
  onCreated,
  canRun,
  canReview,
  onReviewed,
}: {
  dealId: string;
  runs: UnderwritingRun[];
  schema: UnderwritingInputSchema;
  currency?: string;
  onCreated: (run: UnderwritingRun) => void;
  canRun: boolean;
  canReview: boolean;
  onReviewed: (run: UnderwritingRun) => void;
}) {
  const [openingRunId, setOpeningRunId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [reviewRunId, setReviewRunId] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  useEffect(() => {
    setInputs(Object.fromEntries(schema.fields.map((field) => [
      field.name,
      formatUnderwritingInputDefault(field),
    ])));
    setShowAdvanced(false);
    setShowForm(false);
  }, [schema]);

  const openModel = async (run: UnderwritingRun) => {
    if (!run.model_artifact_id) return;
    setOpeningRunId(run.run_id);
    try {
      const detail = await creApi.getUnderwritingRun(dealId, run.run_id);
      if (detail.artifact) {
        await downloadArtifact({
          artifactId: detail.artifact.artifact_id,
          downloadUrl: detail.artifact.download_url || undefined,
          title: detail.artifact.title,
          format: detail.artifact.format,
        });
      }
    } finally {
      setOpeningRunId(null);
    }
  };

  const createRun = async () => {
    setIsRunning(true);
    setRunError(null);
    try {
      const body: Record<string, string | number> = {};
      for (const field of schema.fields) {
        const value = inputs[field.name]?.trim();
        if (!value) continue;
        const parsed = Number(value.replace(/,/g, ''));
        if (!Number.isFinite(parsed)) continue;
        body[field.name] = field.kind === 'percent' ? parsed / 100 : parsed;
      }
      const response = await creApi.createUnderwritingRun(dealId, body as UnderwritingRunRequest);
      onCreated(response.run);
      setShowForm(false);
    } catch (error) {
      setRunError(underwritingRunError(error));
    } finally {
      setIsRunning(false);
    }
  };

  const reviewRun = async (run: UnderwritingRun, reviewStatus: 'approved' | 'rejected') => {
    if (reviewStatus === 'rejected' && reviewNote.trim().length < 10) return;
    setIsReviewing(true);
    try {
      const response = await creApi.reviewUnderwritingRun(dealId, run.run_id, {
        review_status: reviewStatus,
        note: reviewNote.trim() || undefined,
      });
      onReviewed(response.run);
      setReviewRunId(null);
      setReviewNote('');
    } finally {
      setIsReviewing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">{schema.title}</h2>
          <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            {schema.description} Uses the current reviewed Deal evidence.
          </p>
        </div>
        {canRun && !showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="ui-control-copy inline-flex items-center gap-1.5 bg-foreground px-3 py-2    text-background"
          >
            <Play className="h-3.5 w-3.5" />
            Run underwriting
          </button>
        )}
      </div>
      {showForm && (
        <section className="border-b border-border pb-5">
          <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
            {schema.fields.filter((field) => field.required).map((field) => (
              <UnderwritingInput
                key={field.name}
                field={field}
                value={inputs[field.name] || ''}
                currency={currency || 'ZAR'}
                onChange={(value) => setInputs((current) => ({ ...current, [field.name]: value }))}
              />
            ))}
          </div>
          {schema.fields.some((field) => !field.required) && (
            <button
              type="button"
              onClick={() => setShowAdvanced((current) => !current)}
              className="mt-4 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground"
            >
              {showAdvanced ? 'Hide additional assumptions' : 'Additional assumptions'}
            </button>
          )}
          {showAdvanced && (
            <div className="mt-3 grid max-w-3xl gap-3 sm:grid-cols-3">
              {schema.fields.filter((field) => !field.required).map((field) => (
                <UnderwritingInput
                  key={field.name}
                  field={field}
                  value={inputs[field.name] || ''}
                  currency={currency || 'ZAR'}
                  onChange={(value) => setInputs((current) => ({ ...current, [field.name]: value }))}
                />
              ))}
            </div>
          )}
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={() => void createRun()}
              className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
            >
              {isRunning ? 'Running...' : 'Run base and downside cases'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="ui-control-copy px-3 py-2  text-muted-foreground">
              Cancel
            </button>
          </div>
          {runError && <p className="mt-3 text-xs text-red-600">{runError}</p>}
        </section>
      )}
      {runs.length === 0 && !showForm && (
        <p className="py-10 text-center text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Underwriting has not been run.
        </p>
      )}
      {runs.map((run) => (
        <section key={run.run_id} className="border-y border-border py-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground">{underwritingRunStatusLabel(run.status)}</p>
              <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                {formatProductDate(run.created_at)} · {underwritingReviewStatusLabel(run.review_status)}
              </p>
            </div>
            {run.model_artifact_id && (
              <button
                type="button"
                onClick={() => void openModel(run)}
                className="ui-control-copy    text-muted-foreground hover:text-foreground"
              >
                {openingRunId === run.run_id ? 'Opening...' : 'Open XLSX model'}
              </button>
            )}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            {Object.entries(run.metrics).slice(0, 8).map(([key, value]) => (
              <div key={key}>
                <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{productFieldLabel(key)}</p>
                <p className="mt-1 text-sm font-normal tracking-[-0.025em] text-foreground">
                  {key.includes('price') || key.includes('noi')
                    ? formatFinancialValue(value as string | number, currency)
                    : formatValue(value)}
                </p>
              </div>
            ))}
          </div>
          {run.warnings.length > 0 && (
            <p className="mt-4 text-xs font-normal tracking-[-0.025em] text-muted-foreground">{run.warnings.join(' · ')}</p>
          )}
          {(run.production_deliverable_id || (run.policy_evaluation_ids?.length ?? 0) > 0) && (
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
              <span>{run.production_deliverable_id ? 'Professional deliverable versioned' : 'No professional deliverable yet'}</span>
              <span>{(run.policy_evaluation_ids?.length ?? 0) > 0 ? `${run.policy_evaluation_ids?.length} firm policy evaluation${run.policy_evaluation_ids?.length === 1 ? '' : 's'}` : 'Firm policy not evaluated'}</span>
              {run.production_version_id && <span>Accepted version pending professional review</span>}
            </div>
          )}
          {canReview && run.status === 'completed' && run.review_status === 'pending' && (
            <div className="mt-5 max-w-2xl border-t border-border pt-4">
              <textarea
                value={reviewRunId === run.run_id ? reviewNote : ''}
                onFocus={() => {
                  if (reviewRunId !== run.run_id) {
                    setReviewRunId(run.run_id);
                    setReviewNote('');
                  }
                }}
                onChange={(event) => {
                  setReviewRunId(run.run_id);
                  setReviewNote(event.target.value);
                }}
                placeholder="Review note"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={() => void reviewRun(run, 'approved')}
                  className="ui-control-copy bg-foreground px-3 py-2  text-background disabled:opacity-40"
                >
                  Approve underwriting
                </button>
                <button
                  type="button"
                  disabled={isReviewing || reviewRunId !== run.run_id || reviewNote.trim().length < 10}
                  onClick={() => void reviewRun(run, 'rejected')}
                  className="ui-control-copy bg-muted px-3 py-2  text-muted-foreground disabled:opacity-40"
                >
                  Reject
                </button>
              </div>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

function formatUnderwritingInputDefault(field: UnderwritingInputField) {
  if (field.default === undefined || field.default === null) return '';
  const value = Number(field.default);
  return String(field.kind === 'percent' ? value * 100 : value);
}

function UnderwritingInput({
  field,
  value,
  currency,
  onChange,
}: {
  field: UnderwritingInputField;
  value: string;
  currency: string;
  onChange: (value: string) => void;
}) {
  const suffix = field.kind === 'percent'
    ? '%'
    : field.kind === 'years'
      ? 'years'
      : field.kind === 'money'
        ? currency
        : null;
  return (
    <label className="space-y-1">
      <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
        {field.label}{field.required ? ' *' : ''}
      </span>
      <span className="flex h-9 items-center bg-muted">
        <input
          inputMode="decimal"
          required={field.required}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={field.label}
          title={field.help_text ?? undefined}
          className="h-9 min-w-0 flex-1 bg-transparent px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none"
        />
        {suffix && <span className="pr-3 text-xs text-muted-foreground">{suffix}</span>}
      </span>
    </label>
  );
}

function underwritingRunError(error: unknown) {
  const response = (error as {
    response?: { data?: { detail?: { readiness?: { checks?: Array<{ passed: boolean; detail?: string }> } } } };
  }).response;
  const failed = response?.data?.detail?.readiness?.checks
    ?.filter((check) => !check.passed && check.detail)
    .map((check) => check.detail as string);
  return failed?.length
    ? failed.join(' ')
    : 'Underwriting could not run. Check the required assumptions and reviewed Deal evidence.';
}

function DecisionView({
  dealId,
  packages,
  runs,
  currentUserId,
  members,
  onCreated,
  capabilities,
}: {
  dealId: string;
  packages: DecisionPackage[];
  runs: UnderwritingRun[];
  currentUserId?: string;
  members: WorkspaceMember[];
  onCreated: (item: DecisionPackage) => void;
  capabilities?: DealCapabilities;
}) {
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [recommendation, setRecommendation] = useState<'approve' | 'decline' | 'conditional'>('approve');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [investmentThesis, setInvestmentThesis] = useState('');
  const [keyRisk, setKeyRisk] = useState('');
  const [mitigant, setMitigant] = useState('');
  const [packageConditions, setPackageConditions] = useState('');
  const [checkpoints, setCheckpoints] = useState<Array<{
    id: string;
    name: string;
    requiredRole: string;
    assignedUserId: string;
  }>>([{ id: 'checkpoint-1', name: 'Investment Committee', requiredRole: 'Committee Member', assignedUserId: '' }]);
  const [isCreatingPackage, setIsCreatingPackage] = useState(false);
  const [packageError, setPackageError] = useState<string | null>(null);
  const [packageDetail, setPackageDetail] = useState<DecisionPackageDetailContract | null>(null);
  const [checkpointNote, setCheckpointNote] = useState('');
  const [checkpointConditions, setCheckpointConditions] = useState('');
  const [finalRationale, setFinalRationale] = useState('');
  const [finalConditions, setFinalConditions] = useState('');
  const [showOutcome, setShowOutcome] = useState(false);
  const [summary, setSummary] = useState('');
  const [status, setStatus] = useState<'on_plan' | 'outperforming' | 'underperforming' | 'realized'>('on_plan');
  const [outcomeSchema, setOutcomeSchema] = useState<OutcomeInputSchemaContract | null>(null);
  const [outcomeMetrics, setOutcomeMetrics] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const latestRun = runs.find((run) => (
    run.status === 'completed' && run.review_status === 'approved'
  ));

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

  useEffect(() => {
    if (!packageDetail?.decision || !packageDetail.capabilities.can_record_outcome) {
      setOutcomeSchema(null);
      return;
    }
    let mounted = true;
    creApi.getDealOutcomeInputSchema(dealId)
      .then((schema) => {
        if (!mounted) return;
        setOutcomeSchema(schema);
        setOutcomeMetrics(Object.fromEntries(schema.fields.map((field) => [field.name, ''])));
      })
      .catch(() => {
        if (mounted) setOutcomeSchema(null);
      });
    return () => { mounted = false; };
  }, [dealId, packageDetail?.capabilities.can_record_outcome, packageDetail?.decision]);

  const createPackage = async () => {
    if (!latestRun || checkpoints.some((checkpoint) => !checkpoint.assignedUserId || !checkpoint.name.trim())) return;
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
        conditions: packageConditions.split('\n').map((condition) => condition.trim()).filter(Boolean),
        checkpoints: checkpoints.map((checkpoint) => ({
          name: checkpoint.name.trim(),
          required_role: checkpoint.requiredRole.trim() || null,
          assigned_user_id: checkpoint.assignedUserId,
        })),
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
    Object.entries(outcomeMetrics).forEach(([key, value]) => {
      if (value.trim() && Number.isFinite(Number(value))) actualMetrics[key] = Number(value);
    });
    if (Object.keys(actualMetrics).length === 0) return;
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
      setOutcomeMetrics((current) => Object.fromEntries(Object.keys(current).map((key) => [key, ''])));
    } catch {
      setMessage('The outcome could not be recorded. The Deal must have a final decision.');
    } finally {
      setIsSaving(false);
    }
  };

  const decidePendingCheckpoint = async (
    decision: 'approved' | 'declined' | 'conditional',
  ) => {
    const checkpoint = packageDetail?.checkpoints.find((item) => item.status === 'pending');
    if (!packageDetail || !checkpoint || checkpointNote.trim().length < 3) return;
    setIsSaving(true);
    try {
      await creApi.decideCheckpoint(
        dealId,
        packageDetail.package.package_id,
        checkpoint.checkpoint_id,
        {
          decision,
          note: checkpointNote.trim(),
          conditions: decision === 'conditional'
            ? checkpointConditions.split('\n').map((condition) => condition.trim()).filter(Boolean)
            : [],
        },
      );
      const refreshed = await creApi.getDecisionPackage(
        dealId, packageDetail.package.package_id,
      );
      setPackageDetail(refreshed);
      setCheckpointNote('');
      setCheckpointConditions('');
    } finally {
      setIsSaving(false);
    }
  };

  const finalizeDecision = async (
    decision: 'approved' | 'declined' | 'conditional',
  ) => {
    if (!packageDetail || finalRationale.trim().length < 10) return;
    setIsSaving(true);
    try {
      await creApi.finalizeDecisionPackage(
        dealId,
        packageDetail.package.package_id,
        {
          decision,
          rationale: finalRationale.trim(),
          conditions: decision === 'conditional'
            ? finalConditions.split('\n').map((condition) => condition.trim()).filter(Boolean)
            : [],
        },
      );
      const refreshed = await creApi.getDecisionPackage(
        dealId, packageDetail.package.package_id,
      );
      setPackageDetail(refreshed);
      setFinalRationale('');
      setFinalConditions('');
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
          {capabilities?.can_prepare_decision && !showPackageForm && (
            <button
              type="button"
              disabled={!latestRun || members.length === 0}
              onClick={() => setShowPackageForm(true)}
              className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
            >
              Prepare decision package
            </button>
          )}
        </div>
        {!latestRun && (
          <p className="mt-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Approve an underwriting run before preparing a decision.
          </p>
        )}
        {showPackageForm && (
          <div className="mt-5 max-w-3xl space-y-3">
            <Select value={recommendation} onValueChange={(value) => setRecommendation(value as typeof recommendation)}>
              <SelectTrigger className="h-9 w-[220px] rounded-md border-0 bg-muted px-3 text-foreground shadow-none focus:ring-0 focus:ring-offset-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-border">
                <SelectItem value="approve">Recommend approval</SelectItem>
                <SelectItem value="conditional">Recommend conditional approval</SelectItem>
                <SelectItem value="decline">Recommend decline</SelectItem>
              </SelectContent>
            </Select>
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
            {recommendation === 'conditional' && (
              <textarea
                value={packageConditions}
                onChange={(event) => setPackageConditions(event.target.value)}
                placeholder="Recommended approval conditions — one per line"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            )}
            <div className="space-y-3 border-y border-border py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[-0.025em] text-muted-foreground">Approval checkpoints</p>
                  <p className="mt-1 text-xs text-muted-foreground">Approvals occur in the order shown and remain independently assigned.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckpoints((current) => [
                    ...current,
                    {
                      id: `checkpoint-${Date.now()}`,
                      name: '',
                      requiredRole: '',
                      assignedUserId: '',
                    },
                  ])}
                  className="ui-control-copy px-2 py-1"
                >
                  Add checkpoint
                </button>
              </div>
              {checkpoints.map((checkpoint, index) => (
                <div key={checkpoint.id} className="grid gap-2 sm:grid-cols-[32px_1fr_1fr_1fr_auto] sm:items-center">
                  <span className="text-xs text-muted-foreground">{index + 1}</span>
                  <input
                    value={checkpoint.name}
                    onChange={(event) => setCheckpoints((current) => current.map((item) => (
                      item.id === checkpoint.id ? { ...item, name: event.target.value } : item
                    )))}
                    placeholder="Checkpoint name"
                    className="h-9 bg-muted px-3 text-sm text-foreground outline-none"
                  />
                  <input
                    value={checkpoint.requiredRole}
                    onChange={(event) => setCheckpoints((current) => current.map((item) => (
                      item.id === checkpoint.id ? { ...item, requiredRole: event.target.value } : item
                    )))}
                    placeholder="Required role"
                    className="h-9 bg-muted px-3 text-sm text-foreground outline-none"
                  />
                  <Select
                    value={checkpoint.assignedUserId}
                    onValueChange={(value) => setCheckpoints((current) => current.map((item) => (
                      item.id === checkpoint.id ? { ...item, assignedUserId: value } : item
                    )))}
                  >
                    <SelectTrigger className="h-9 w-full rounded-md border-0 bg-muted px-3 text-foreground shadow-none focus:ring-0 focus:ring-offset-0">
                      <SelectValue placeholder="Assign approver" />
                    </SelectTrigger>
                    <SelectContent className="border-border">
                      {members.filter((member) => member.is_active).map((member) => (
                        <SelectItem key={member.user_id} value={member.user_id}>
                          {member.name || member.email} · {workspaceRoleLabel(member.role)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <button
                    type="button"
                    disabled={checkpoints.length === 1}
                    onClick={() => setCheckpoints((current) => current.filter((item) => item.id !== checkpoint.id))}
                    className="ui-control-copy px-2 py-1 disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              ))}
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
                  || checkpoints.some((checkpoint) => !checkpoint.name.trim() || !checkpoint.assignedUserId)
                  || (recommendation === 'conditional' && packageConditions.trim().length < 3)
                }
                onClick={() => void createPackage()}
                className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
              >
                {isCreatingPackage ? 'Preparing...' : 'Prepare for committee'}
              </button>
              <button type="button" onClick={() => setShowPackageForm(false)} className="ui-control-copy px-3 py-2  text-muted-foreground">
                Cancel
              </button>
            </div>
            {packageError && <p className="text-xs text-red-600">{packageError}</p>}
          </div>
        )}
      </section>
      {packages.length === 0 && !showPackageForm && (
        <p className="py-8 text-center text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          No decision package has been prepared.
        </p>
      )}
      {packages.map((item) => (
        <section key={item.package_id} className="border-b border-border pb-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground">
                {decisionPackageStatusLabel(item.status)}
              </p>
              <h2 className="mt-2 text-lg font-normal tracking-[-0.025em] text-foreground">
                {recommendationLabel(item.recommendation)}
              </h2>
            </div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              {formatProductDate(item.submitted_at || item.created_at)}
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
          <div className="mt-4 divide-y divide-border border-y border-border">
            {[...packageDetail.checkpoints].sort((left, right) => left.sequence - right.sequence).map((checkpoint) => {
              const member = members.find((item) => item.user_id === checkpoint.assigned_user_id);
              return (
                <div key={checkpoint.checkpoint_id} className="grid gap-2 py-3 sm:grid-cols-[32px_1fr_1fr_auto] sm:items-center">
                  <span className="text-xs text-muted-foreground">{checkpoint.sequence}</span>
                  <span className="text-sm text-foreground">{checkpoint.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {member?.name || member?.email || 'Unassigned'}
                    {checkpoint.required_role ? ` · ${checkpoint.required_role}` : ''}
                  </span>
                  <span className="text-xs text-muted-foreground">{checkpoint.status}</span>
                  {checkpoint.conditions.length > 0 && (
                    <p className="sm:col-start-2 sm:col-span-3 text-xs text-muted-foreground">
                      Conditions: {checkpoint.conditions.join(' · ')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          {packageDetail.checkpoints.some((item) => item.status === 'pending') ? (
            <div className="mt-4 max-w-2xl">
              {(() => {
                const pending = packageDetail.checkpoints.find((item) => item.status === 'pending');
                return pending && pending.assigned_user_id !== currentUserId ? (
                  <p className="mb-3 text-xs text-muted-foreground">Waiting for the assigned committee approver.</p>
                ) : null;
              })()}
              <textarea
                value={checkpointNote}
                onChange={(event) => setCheckpointNote(event.target.value)}
                placeholder="Committee note"
                disabled={
                  !packageDetail.capabilities.can_decide_checkpoint
                  || packageDetail.checkpoints.find((item) => item.status === 'pending')?.assigned_user_id !== currentUserId
                }
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              {packageDetail.capabilities.can_decide_checkpoint
                && packageDetail.checkpoints.find((item) => item.status === 'pending')?.assigned_user_id === currentUserId
                && <div className="mt-3 space-y-3">
                <textarea
                  value={checkpointConditions}
                  onChange={(event) => setCheckpointConditions(event.target.value)}
                  placeholder="Conditions for a conditional approval — one per line"
                  className="min-h-16 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('approved')}
                  className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
                >
                  Approve checkpoint
                </button>
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('declined')}
                  className="ui-control-copy bg-muted px-3 py-2    text-muted-foreground disabled:opacity-40"
                >
                  Decline
                </button>
                <button
                  type="button"
                  disabled={checkpointNote.trim().length < 3 || checkpointConditions.trim().length < 3 || isSaving}
                  onClick={() => void decidePendingCheckpoint('conditional')}
                  className="ui-control-copy bg-muted px-3 py-2 text-muted-foreground disabled:opacity-40"
                >
                  Approve with conditions
                </button>
                </div>
              </div>}
            </div>
          ) : packageDetail.capabilities.can_finalize ? (
            <div className="mt-4 max-w-2xl">
              <textarea
                value={finalRationale}
                onChange={(event) => setFinalRationale(event.target.value)}
                placeholder="Final decision rationale"
                className="min-h-20 w-full resize-y bg-muted px-3 py-2 text-sm font-normal tracking-[-0.025em] text-foreground outline-none placeholder:text-muted-foreground"
              />
              <textarea
                value={finalConditions}
                onChange={(event) => setFinalConditions(event.target.value)}
                placeholder="Final approval conditions — one per line"
                className="mt-3 min-h-16 w-full resize-y bg-muted px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || isSaving}
                  onClick={() => void finalizeDecision('approved')}
                  className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
                >
                  Final approval
                </button>
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || isSaving}
                  onClick={() => void finalizeDecision('declined')}
                  className="ui-control-copy bg-muted px-3 py-2    text-muted-foreground disabled:opacity-40"
                >
                  Decline
                </button>
                <button
                  type="button"
                  disabled={finalRationale.trim().length < 10 || finalConditions.trim().length < 3 || isSaving}
                  onClick={() => void finalizeDecision('conditional')}
                  className="ui-control-copy bg-muted px-3 py-2 text-muted-foreground disabled:opacity-40"
                >
                  Final approval with conditions
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs text-muted-foreground">Final decision authority is required.</p>
          )}
        </section>
      )}
      {packageDetail && (packageDetail.policy_evaluations?.length ?? 0) > 0 && (
        <section className="border-b border-border pb-6">
          <h2 className="text-sm text-foreground">Firm policy</h2>
          <div className="mt-3 divide-y divide-border border-y border-border">
            {(packageDetail.policy_evaluations ?? []).map((evaluation) => (
              <div key={evaluation.policy_evaluation_id} className="flex items-center justify-between gap-4 py-3">
                <span className="text-sm text-foreground">Policy evaluation</span>
                <span className="text-xs text-muted-foreground">{evaluation.status} · {evaluation.results.length} results</span>
              </div>
            ))}
          </div>
        </section>
      )}
      {packageDetail?.decision && packageDetail.capabilities.can_record_outcome && <section className="border-t border-border pt-6">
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
              className="ui-control-copy bg-muted px-3 py-2    text-foreground hover:bg-accent"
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
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
                <SelectTrigger className="h-9 w-full rounded-md border-0 bg-muted px-3 text-foreground shadow-none focus:ring-0 focus:ring-offset-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border">
                  <SelectItem value="on_plan">On plan</SelectItem>
                  <SelectItem value="outperforming">Outperforming</SelectItem>
                  <SelectItem value="underperforming">Underperforming</SelectItem>
                  <SelectItem value="realized">Realized</SelectItem>
                </SelectContent>
              </Select>
              {outcomeSchema?.fields.map((field) => (
                <label key={field.name} className="space-y-1">
                  <span className="text-xs text-muted-foreground">{field.label}</span>
                  <span className="flex h-9 items-center bg-muted">
                    <input
                      inputMode="decimal"
                      value={outcomeMetrics[field.name] || ''}
                      onChange={(event) => setOutcomeMetrics((current) => ({
                        ...current,
                        [field.name]: event.target.value,
                      }))}
                      className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs text-foreground outline-none"
                    />
                    <span className="pr-3 text-xs text-muted-foreground">
                      {field.kind === 'percent' ? '%' : productFieldLabel(field.kind)}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {!outcomeSchema && (
              <p className="text-xs text-muted-foreground">The Deal-specific outcome fields could not be loaded.</p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={
                  !summary.trim()
                  || isSaving
                  || !outcomeSchema
                  || !Object.values(outcomeMetrics).some((value) => value.trim() && Number.isFinite(Number(value)))
                }
                onClick={() => void saveOutcome()}
                className="ui-control-copy bg-foreground px-3 py-2    text-background disabled:opacity-40"
              >
                {isSaving ? 'Saving...' : 'Save outcome'}
              </button>
              <button
                type="button"
                onClick={() => setShowOutcome(false)}
                className="ui-control-copy px-3 py-2    text-muted-foreground hover:text-foreground"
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
      <DealProfessionalWork dealId={dealId} />
    </div>
  );
}
