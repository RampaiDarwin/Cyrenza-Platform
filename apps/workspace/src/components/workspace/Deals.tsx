import { useCallback, useDeferredValue, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronsUpDown,
  MoreHorizontal,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { SearchField } from '@/components/ui/forms/search-field';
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
import { creApi, type AssetClass, type DealStage, type DealStatus, type DealType } from '@/lib/api/cre';
import { vaultApi } from '@/lib/api/vault';
import { notify } from '@/lib/notify';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import {
  dealAssistantContext,
  dealDecisionsQueryOptions,
  dealListQueryOptions,
  dealPositionQueryOptions,
  dealRoomQueryOptions,
  dealWorkQueryOptions,
  professionalWorkAssistantContext,
  type AssistantDealContext,
} from '@/lib/experience';
import { dealPath, dealRoomPath, dealWorkListPath, type DealDestination } from '@/lib/product-routes';
import {
  assetClassLabel,
  dealStageLabel,
  dealStatusLabel,
  dealTypeLabel,
  formatFinancialValue,
  formatProductDate,
  productFieldLabel,
} from '@/lib/product-language';
import { useAuthStore, useUIStore, useWorkspacesStore } from '@/stores';
import type { WorkspaceMember } from '@/stores/workspaces/types';
import type { DealListHeaderState, DealListView, DealRoomHeaderState } from './deal-navigation';
import { DealCreate } from './DealCreate';
import { DealDecisions } from './DealDecisions';
import { DealPosition } from './DealPosition';
import { DealRoom } from './DealRoom';
import { DealWork, DealWorkList } from './DealWork';
import { FilterOptionPicker, FilterRange, FilterTextValue, ProfessionalFilters } from './ProfessionalFilters';

type DealSortField = 'latest_activity' | 'critical_date' | 'name' | 'headline_amount' | 'created_at';
type DealSavedView = DealListView | 'custom';

const DEAL_TYPES: DealType[] = ['acquisition', 'refinance', 'debt_placement', 'development', 'lease_transaction', 'disposition', 'workout', 'asset_review'];
const ASSET_CLASSES: AssetClass[] = ['office', 'retail', 'industrial', 'logistics', 'multifamily', 'hospitality', 'self_storage', 'data_center', 'mixed_use', 'land', 'other'];

const EMPTY_WORKSPACE_MEMBERS: WorkspaceMember[] = [];

export function Deals({
  dealId,
  dealDestination = 'position',
  professionalWorkId,
  decisionPackageId,
  onDealListHeaderChange,
  onDealRoomHeaderChange,
  onAssistantContextChange,
  onAssistantOpen,
}: {
  dealId?: string;
  dealDestination?: DealDestination;
  professionalWorkId?: string;
  decisionPackageId?: string;
  onDealListHeaderChange?: (state: DealListHeaderState | null) => void;
  onDealRoomHeaderChange?: (state: DealRoomHeaderState | null) => void;
  onAssistantContextChange?: (context: AssistantDealContext | null) => void;
  onAssistantOpen?: () => void;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentUserId = useAuthStore((state) => state.user?.user_id);
  const workspaceMembers = useWorkspacesStore((state) => (
    workspaceId ? state.members.get(workspaceId) || EMPTY_WORKSPACE_MEMBERS : EMPTY_WORKSPACE_MEMBERS
  ));
  const fetchWorkspaceMembers = useWorkspacesStore((state) => state.fetchMembers);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [dealOffset, setDealOffset] = useState(0);
  const selectedDealId = dealId || null;
  const [query, setQuery] = useState('');
  const deferredDealQuery = useDeferredValue(query);
  const [status, setStatus] = useState<'all' | DealStatus>('active');
  const [savedView, setSavedView] = useState<DealSavedView>('active');
  const [dealTypeFilter, setDealTypeFilter] = useState<'all' | DealType>('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [criticalBefore, setCriticalBefore] = useState('');
  const [criticalFrom, setCriticalFrom] = useState('');
  const [assetClassFilter, setAssetClassFilter] = useState<'all' | AssetClass>('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [originFilter, setOriginFilter] = useState('');
  const [counterpartyFilter, setCounterpartyFilter] = useState('');
  const [headlineAmountMin, setHeadlineAmountMin] = useState('');
  const [headlineAmountMax, setHeadlineAmountMax] = useState('');
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');
  const [unassignedOwner, setUnassignedOwner] = useState(false);
  const [dealSort, setDealSort] = useState<{ field: DealSortField; order: 'asc' | 'desc' }>({
    field: 'latest_activity',
    order: 'desc',
  });
  const [dealActionId, setDealActionId] = useState<string | null>(null);
  const [showEditDeal, setShowEditDeal] = useState(false);
  const [editDealName, setEditDealName] = useState('');
  const [editSubjectLabel, setEditSubjectLabel] = useState('');
  const [editCurrency, setEditCurrency] = useState('');
  const [editHeadlineAmount, setEditHeadlineAmount] = useState('');
  const [editTargetClose, setEditTargetClose] = useState('');
  const [renderedAt] = useState(() => Date.now());
  const selectDealListView = useCallback((view: DealListView) => {
    setSavedView(view);
    setStatus(view === 'completed' ? 'completed' : view === 'archived' ? 'archived' : 'active');
    setDealOffset(0);
  }, []);
  const normalizedDealQuery = deferredDealQuery.trim();
  const listQuery = useQuery({
    ...dealListQueryOptions({
      workspaceId: workspaceId || '',
      params: {
        status: status === 'all' ? undefined : status,
        all_statuses: status === 'all',
        deal_type: dealTypeFilter === 'all' ? undefined : dealTypeFilter,
        stage: stageFilter === 'all' ? undefined : stageFilter as DealStage,
        owner_user_id: ownerFilter === 'all' || ownerFilter === 'unassigned' ? undefined : ownerFilter,
        owner_unassigned: ownerFilter === 'unassigned' || unassignedOwner || undefined,
        needs_my_action: savedView === 'needs_attention' || undefined,
        attention_only: savedView === 'needs_attention' || undefined,
        asset_class: assetClassFilter === 'all' ? undefined : assetClassFilter,
        location: locationFilter.trim() || undefined,
        critical_to: criticalBefore || undefined,
        critical_from: criticalFrom || undefined,
        origin_channel: originFilter.trim() || undefined,
        counterparty: counterpartyFilter.trim() || undefined,
        headline_amount_min: headlineAmountMin || undefined,
        headline_amount_max: headlineAmountMax || undefined,
        created_from: createdFrom || undefined,
        created_to: createdTo || undefined,
        q: normalizedDealQuery.length >= 2 ? normalizedDealQuery : undefined,
        sort: dealSort.field,
        order: dealSort.order,
        offset: dealOffset,
        limit: 50,
      },
    }),
    enabled: Boolean(workspaceId),
  });
  const positionQuery = useQuery({
    ...dealPositionQueryOptions({
      workspaceId: workspaceId || '',
      dealId: selectedDealId || '',
    }),
    // The position loader composes Deal detail, Properties, Work, activity,
    // and Decisions. Never mount it for the Deal index or an empty workspace.
    enabled: Boolean(workspaceId && selectedDealId),
  });
  const dealContractQuery = useQuery({
    queryKey: ['deals', 'contract', workspaceId],
    queryFn: () => creApi.getDealContract(workspaceId!),
    enabled: Boolean(workspaceId && selectedDealId),
    staleTime: 300_000,
  });
  const workQuery = useQuery({
    ...dealWorkQueryOptions({
      workspaceId: workspaceId || '',
      dealId: selectedDealId || '',
      professionalWorkId: professionalWorkId || '',
    }),
    enabled: Boolean(
      workspaceId
      && selectedDealId
      && dealDestination === 'work'
      && professionalWorkId,
    ),
  });
  const roomQuery = useQuery({
    ...dealRoomQueryOptions({
      workspaceId: workspaceId || '',
      dealId: selectedDealId || '',
    }),
    enabled: Boolean(
      workspaceId && selectedDealId && dealDestination === 'room',
    ),
  });
  const decisionsQuery = useQuery({
    ...dealDecisionsQueryOptions({
      workspaceId: workspaceId || '',
      dealId: selectedDealId || '',
      decisionPackageId,
    }),
    enabled: Boolean(
      workspaceId && selectedDealId && dealDestination === 'decisions',
    ),
  });

  useEffect(() => {
    if (!selectedDealId) {
      setBreadcrumbTrail([]);
      return;
    }
    setBreadcrumbTrail([
      { label: positionQuery.data?.brief.deal.name || 'Deal' },
    ]);
  }, [positionQuery.data?.brief.deal.name, selectedDealId, setBreadcrumbTrail]);

  useEffect(() => {
    if (!workspaceId) return;
    void fetchWorkspaceMembers(workspaceId).catch(() => undefined);
  }, [fetchWorkspaceMembers, workspaceId]);

  const updateDealArchiveStatus = async (deal: NonNullable<typeof listQuery.data>['deals'][number]) => {
    const nextStatus: DealStatus = deal.status === 'archived' ? 'active' : 'archived';
    setDealActionId(deal.deal_id);
    try {
      await creApi.updateDeal(deal.deal_id, { status: nextStatus });
      await listQuery.refetch();
      notify.success(nextStatus === 'archived' ? 'Deal archived' : 'Deal restored');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The Deal could not be updated.');
    } finally {
      setDealActionId(null);
    }
  };

  const isLoadingDetail = positionQuery.isLoading
    || (dealDestination === 'work' && Boolean(professionalWorkId) && workQuery.isLoading)
    || (dealDestination === 'room' && roomQuery.isLoading)
    || (dealDestination === 'decisions' && decisionsQuery.isLoading);
  const detailError = positionQuery.isError
    ? 'This Deal could not be loaded.'
    : workQuery.isError
      ? 'Work could not be loaded.'
      : roomQuery.isError
        ? 'Deal evidence could not be loaded.'
        : decisionsQuery.isError
          ? 'Decisions could not be loaded.'
          : null;

  useEffect(() => {
    onDealListHeaderChange?.(selectedDealId
      ? null
      : {
          activeView: savedView === 'custom' ? null : savedView,
          onViewChange: selectDealListView,
        });
  }, [onDealListHeaderChange, savedView, selectDealListView, selectedDealId]);

  useEffect(() => {
    // Deal Room is the Deal's evidence environment. Structured reviews belong
    // to named Work and are no longer exposed as Deal Room modes.
    onDealRoomHeaderChange?.(null);
  }, [onDealRoomHeaderChange, selectedDealId]);

  useEffect(() => {
    if (!selectedDealId) {
      onAssistantContextChange?.(null);
      return;
    }
    if (dealDestination === 'work' && workQuery.data) {
      const componentType = {
        tabular: 'tabular_review',
        analysis: 'analysis_run',
        diligence: 'diligence_issue',
        deliverable: 'deliverable',
      }[workQuery.data.naturalSurface];
      const nativeComponents = workQuery.data.work.components.filter(
        (component) => component.component_type === componentType,
      );
      onAssistantContextChange?.(
        professionalWorkAssistantContext(workQuery.data.work, {
          ...(nativeComponents.length === 1
            ? { componentId: nativeComponents[0].component_id }
            : {}),
        }),
      );
      return;
    }
    onAssistantContextChange?.(dealAssistantContext(selectedDealId));
  }, [
    dealDestination,
    onAssistantContextChange,
    selectedDealId,
    workQuery.data,
  ]);

  const visibleDeals = listQuery.data?.deals ?? [];
  const dealListTotal = listQuery.data?.total ?? 0;
  const dealListHasMore = listQuery.data?.has_more ?? false;
  const listCapabilities = listQuery.data?.capabilities;
  const isLoading = listQuery.isLoading;
  const error = listQuery.isError ? 'Deals could not be loaded.' : null;
  const toggleDealSort = (field: DealSortField) => {
    setDealOffset(0);
    setDealSort((current) => ({
      field,
      order: current.field === field && current.order === 'asc' ? 'desc' : 'asc',
    }));
  };
  const hasNoDeals = dealListTotal === 0 && status === 'all' && !query.trim();
  const hasNoActiveDeals = dealListTotal === 0 && !query.trim() && status === 'active';
  const stageOptions = Array.from(new Set(
    Object.values(dealContractQuery.data?.stages_by_deal_type ?? {}).flat(),
  ));
  const ownerLabel = ownerFilter === 'unassigned'
    ? 'Unassigned'
    : workspaceMembers.find((member) => member.user_id === ownerFilter)?.name;
  const clearDealFilters = () => {
    setDealTypeFilter('all');
    setStageFilter('all');
    setOwnerFilter('all');
    setUnassignedOwner(false);
    setCriticalBefore('');
    setCriticalFrom('');
    setAssetClassFilter('all');
    setLocationFilter('');
    setOriginFilter('');
    setCounterpartyFilter('');
    setHeadlineAmountMin('');
    setHeadlineAmountMax('');
    setCreatedFrom('');
    setCreatedTo('');
    setDealOffset(0);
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

  const refreshDealPosition = () => positionQuery.refetch();
  const updateSelectedDeal = async (patch: Parameters<typeof creApi.updateDeal>[1], success: string) => {
    if (!selectedDealId) return;
    setDealActionId(selectedDealId);
    try {
      await creApi.updateDeal(selectedDealId, patch);
      await Promise.all([positionQuery.refetch(), listQuery.refetch()]);
      notify.success(success);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The Deal could not be updated.');
    } finally {
      setDealActionId(null);
    }
  };
  const retrySelectedExperience = () => {
    void positionQuery.refetch();
    if (dealDestination === 'work' && professionalWorkId) void workQuery.refetch();
    if (dealDestination === 'room') void roomQuery.refetch();
    if (dealDestination === 'decisions') void decisionsQuery.refetch();
  };

  if (selectedDealId) {
    const deal = positionQuery.data?.brief.deal;
    const property = positionQuery.data?.brief.property;
    const owner = workspaceMembers.find((member) => member.user_id === deal?.assigned_user_id);
    const attention = positionQuery.data?.detail.commercial_context.attention ?? [];
    const criticalDates = positionQuery.data?.detail.commercial_context.critical_dates ?? [];
    const nearestCriticalDate = [...criticalDates]
      .filter((item) => new Date(item.date).getTime() >= renderedAt)
      .sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime())[0];
    return (
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full px-6 py-10 md:px-8">
          {deal && <header className="mb-8 border-b border-border pb-6">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>{dealTypeLabel(deal.deal_type)}</span>{deal.deal_code && <><span>·</span><span>{deal.deal_code}</span></>}<span>·</span><span>{dealStatusLabel(deal.status)}</span></div>
                <h1 className="mt-2 truncate text-2xl text-foreground">{deal.name}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{property?.name || deal.subject_label || 'Subject not established'}</p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {positionQuery.data?.brief.capabilities.can_edit_deal && <button type="button" onClick={() => { setEditDealName(deal.name); setEditSubjectLabel(deal.subject_label || ''); setEditCurrency(deal.currency); setEditHeadlineAmount(String(deal.headline_amount ?? deal.target_price ?? '')); setEditTargetClose(deal.target_close_date || ''); setShowEditDeal(true); }} className="ui-control-copy bg-muted px-3 py-2 text-foreground">Edit Deal</button>}
                {positionQuery.data?.brief.capabilities.can_edit_deal && <DropdownMenu><DropdownMenuTrigger asChild><button type="button" className="ui-control-copy flex items-center gap-1.5 bg-muted px-3 py-2 text-foreground">Change stage<ChevronDown className="h-3.5 w-3.5" /></button></DropdownMenuTrigger><DropdownMenuContent align="end">{(dealContractQuery.data?.stages_by_deal_type[deal.deal_type] ?? []).map((stage) => <DropdownMenuItem key={stage} disabled={stage === deal.stage || dealActionId === deal.deal_id} onSelect={() => void updateSelectedDeal({ stage: stage as DealStage }, `Deal moved to ${dealStageLabel(stage)}`)}>{dealStageLabel(stage)}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>}
                {positionQuery.data?.brief.capabilities.can_manage_documents && <button type="button" onClick={() => navigateWorkspace(dealRoomPath(deal.deal_id))} className="ui-control-copy bg-muted px-3 py-2 text-foreground">Add evidence</button>}
                <button type="button" onClick={() => navigateWorkspace(dealWorkListPath(deal.deal_id))} className="ui-control-copy bg-muted px-3 py-2 text-foreground">Begin Work</button>
                <button type="button" onClick={() => { onAssistantContextChange?.(dealAssistantContext(deal.deal_id)); onAssistantOpen?.(); }} className="ui-control-copy bg-foreground px-3 py-2 text-background">Open Cyrenza</button>
                {positionQuery.data?.brief.capabilities.can_edit_deal && <DropdownMenu><DropdownMenuTrigger asChild><button type="button" className="ui-control-copy px-2 py-2 text-muted-foreground"><MoreHorizontal className="h-4 w-4" /></button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => void creApi.updateDeal(deal.deal_id, { status: deal.status === 'archived' ? 'active' : 'archived' }).then(() => Promise.all([positionQuery.refetch(), listQuery.refetch()]))}>{deal.status === 'archived' ? 'Restore Deal' : 'Archive Deal'}</DropdownMenuItem></DropdownMenuContent></DropdownMenu>}
              </div>
            </div>
            <div className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-6">
              <DetailMetric label="Stage" value={dealStageLabel(deal.stage)} />
              <DetailMetric label="Status" value={dealStatusLabel(deal.status)} />
              <DetailMetric label="Owner" value={owner?.name || 'Unassigned'} />
              <DetailMetric label={productFieldLabel(deal.headline_amount_type || 'Headline amount')} value={formatFinancialValue(deal.headline_amount ?? deal.target_price, deal.currency)} />
              <DetailMetric label="Nearest critical date" value={nearestCriticalDate ? `${formatProductDate(nearestCriticalDate.date)} · ${nearestCriticalDate.label || productFieldLabel(nearestCriticalDate.date_type)}` : formatProductDate(deal.target_close_date)} />
              <DetailMetric label="Material attention" value={attention.length ? String(attention.length) : 'None'} />
            </div>
          </header>}

          {isLoadingDetail ? (
            <LoadingRows />
          ) : detailError ? (
            <EmptyState
              title="Deal unavailable"
              description={detailError}
              action={<button type="button" onClick={retrySelectedExperience} className="ui-control-copy bg-foreground px-3 py-2 text-background">Try again</button>}
            />
          ) : dealDestination === 'position' ? (
            <DealPosition position={positionQuery.data} />
          ) : dealDestination === 'room' ? (
            <DealRoom
              dealId={selectedDealId}
              room={roomQuery.data}
              onRefresh={() => roomQuery.refetch()}
              onOpenEvidence={openEvidence}
            />
          ) : dealDestination === 'work' ? (
            professionalWorkId ? (
              <DealWork
                dealId={selectedDealId}
                workspaceId={workspaceId}
                experience={workQuery.data}
                currency={deal?.currency || 'ZAR'}
                dealCapabilities={positionQuery.data?.brief.capabilities}
                onRefresh={() => workQuery.refetch()}
                onRefreshPosition={refreshDealPosition}
                onOpenEvidence={openEvidence}
              />
            ) : (
              <DealWorkList
                dealId={selectedDealId}
                work={positionQuery.data?.work.items || []}
                currentUserId={currentUserId}
                onNewWork={() => {
                  onAssistantContextChange?.(dealAssistantContext(selectedDealId));
                  onAssistantOpen?.();
                }}
              />
            )
          ) : (
            <DealDecisions
              dealId={selectedDealId}
              experience={decisionsQuery.data}
              selectedPackageId={decisionPackageId}
              currentUserId={currentUserId}
              members={workspaceMembers}
              onRefresh={() => decisionsQuery.refetch()}
              onRefreshPosition={refreshDealPosition}
              capabilities={positionQuery.data?.brief.capabilities}
            />
          )}

          {showEditDeal && deal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 p-4" role="dialog" aria-modal="true" aria-label={`Edit ${deal.name}`}><section className="w-full max-w-xl border border-border bg-background p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><h2 className="text-lg text-foreground">Edit Deal</h2><p className="mt-1 text-xs text-muted-foreground">Update the commercial identity without changing the workspace structure.</p></div><button type="button" onClick={() => setShowEditDeal(false)} className="ui-control-copy text-muted-foreground">Close</button></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><EditField label="Deal name" value={editDealName} onChange={setEditDealName} /><EditField label="Subject label" value={editSubjectLabel} onChange={setEditSubjectLabel} /><EditField label="Currency" value={editCurrency} onChange={(value) => setEditCurrency(value.toUpperCase())} /><EditField label="Headline amount" value={editHeadlineAmount} onChange={setEditHeadlineAmount} inputMode="decimal" /><EditField label="Target close date" value={editTargetClose} onChange={setEditTargetClose} type="date" /></div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setShowEditDeal(false)} className="ui-control-copy px-3 py-2 text-muted-foreground">Cancel</button><button type="button" disabled={!editDealName.trim() || dealActionId === deal.deal_id} onClick={() => void updateSelectedDeal({ name: editDealName.trim(), subject_label: editSubjectLabel.trim() || null, currency: editCurrency.trim().toUpperCase() || null, headline_amount: editHeadlineAmount.trim() || null, target_close_date: editTargetClose || null }, 'Deal updated').then(() => setShowEditDeal(false))} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Save Deal</button></div></section></div>}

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
          Active transactions, professional work, and decision records.
        </p>

        <div className="mb-6 flex min-w-0 items-center gap-2 overflow-x-auto pb-1">
          <SearchField
            containerClassName="min-w-[14rem] max-w-sm flex-1"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setDealOffset(0);
            }}
            placeholder="Find a deal"
            aria-label="Find a deal"
          />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <ProfessionalFilters
              onClearAll={clearDealFilters}
              filters={[
                { id: 'deal-type', label: 'Deal type', active: dealTypeFilter !== 'all', valueLabel: dealTypeLabel(dealTypeFilter), clear: () => { setDealTypeFilter('all'); setDealOffset(0); }, editor: <FilterOptionPicker value={dealTypeFilter === 'all' ? '' : dealTypeFilter} onChange={(value) => { setDealTypeFilter(value as DealType); setDealOffset(0); }} options={DEAL_TYPES.map((value) => ({ value, label: dealTypeLabel(value) }))} /> },
                { id: 'stage', label: 'Stage', active: stageFilter !== 'all', valueLabel: dealStageLabel(stageFilter), clear: () => { setStageFilter('all'); setDealOffset(0); }, editor: <FilterOptionPicker value={stageFilter === 'all' ? '' : stageFilter} onChange={(value) => { setStageFilter(value); setDealOffset(0); }} searchable options={stageOptions.map((value) => ({ value, label: dealStageLabel(value) }))} /> },
                { id: 'owner', label: 'Owner', active: ownerFilter !== 'all', valueLabel: ownerLabel, clear: () => { setOwnerFilter('all'); setUnassignedOwner(false); setDealOffset(0); }, editor: <FilterOptionPicker value={ownerFilter === 'all' ? '' : ownerFilter} onChange={(value) => { setOwnerFilter(value); setUnassignedOwner(value === 'unassigned'); setDealOffset(0); }} searchable options={[{ value: 'unassigned', label: 'Unassigned' }, ...workspaceMembers.map((member) => ({ value: member.user_id, label: member.name }))]} /> },
                { id: 'asset-class', label: 'Asset class', active: assetClassFilter !== 'all', valueLabel: assetClassLabel(assetClassFilter), clear: () => { setAssetClassFilter('all'); setDealOffset(0); }, editor: <FilterOptionPicker value={assetClassFilter === 'all' ? '' : assetClassFilter} onChange={(value) => { setAssetClassFilter(value as AssetClass); setDealOffset(0); }} options={ASSET_CLASSES.map((value) => ({ value, label: assetClassLabel(value) }))} /> },
                { id: 'location', label: 'Location', active: Boolean(locationFilter), valueLabel: locationFilter, clear: () => { setLocationFilter(''); setDealOffset(0); }, editor: <FilterTextValue value={locationFilter} onChange={(value) => { setLocationFilter(value); setDealOffset(0); }} placeholder="Property, city, region, or country" /> },
                { id: 'critical-date', label: 'Critical date', active: Boolean(criticalFrom || criticalBefore), valueLabel: criticalFrom && criticalBefore ? `${formatProductDate(criticalFrom)} – ${formatProductDate(criticalBefore)}` : criticalBefore ? `By ${formatProductDate(criticalBefore)}` : `From ${formatProductDate(criticalFrom)}`, clear: () => { setCriticalFrom(''); setCriticalBefore(''); setDealOffset(0); }, editor: <FilterRange from={criticalFrom} to={criticalBefore} onFrom={(value) => { setCriticalFrom(value); setDealOffset(0); }} onTo={(value) => { setCriticalBefore(value); setDealOffset(0); }} /> },
                { id: 'counterparty', label: 'Counterparty', active: Boolean(counterpartyFilter), valueLabel: counterpartyFilter, clear: () => { setCounterpartyFilter(''); setDealOffset(0); }, editor: <FilterTextValue value={counterpartyFilter} onChange={(value) => { setCounterpartyFilter(value); setDealOffset(0); }} placeholder="Find a counterparty" /> },
                { id: 'origin', label: 'Origin', active: Boolean(originFilter), valueLabel: productFieldLabel(originFilter), clear: () => { setOriginFilter(''); setDealOffset(0); }, editor: <FilterTextValue value={originFilter} onChange={(value) => { setOriginFilter(value); setDealOffset(0); }} placeholder="Broker, referral, direct…" /> },
                { id: 'headline-amount', label: 'Headline amount', active: Boolean(headlineAmountMin || headlineAmountMax), valueLabel: headlineAmountMin && headlineAmountMax ? `${headlineAmountMin} – ${headlineAmountMax}` : headlineAmountMax ? `Up to ${headlineAmountMax}` : `From ${headlineAmountMin}`, clear: () => { setHeadlineAmountMin(''); setHeadlineAmountMax(''); setDealOffset(0); }, editor: <FilterRange type="number" from={headlineAmountMin} to={headlineAmountMax} onFrom={(value) => { setHeadlineAmountMin(value); setDealOffset(0); }} onTo={(value) => { setHeadlineAmountMax(value); setDealOffset(0); }} fromLabel="Minimum" toLabel="Maximum" /> },
                { id: 'created-date', label: 'Created date', active: Boolean(createdFrom || createdTo), valueLabel: createdFrom && createdTo ? `${formatProductDate(createdFrom)} – ${formatProductDate(createdTo)}` : createdTo ? `By ${formatProductDate(createdTo)}` : `From ${formatProductDate(createdFrom)}`, clear: () => { setCreatedFrom(''); setCreatedTo(''); setDealOffset(0); }, editor: <FilterRange from={createdFrom} to={createdTo} onFrom={(value) => { setCreatedFrom(value); setDealOffset(0); }} onTo={(value) => { setCreatedTo(value); setDealOffset(0); }} /> },
              ]}
            />
            <Select value={`${dealSort.field}:${dealSort.order}`} onValueChange={(value) => { const [field, order] = value.split(':') as [DealSortField, 'asc' | 'desc']; setDealSort({ field, order }); setDealOffset(0); }}><SelectTrigger aria-label="Sort Deals" className="ui-control-copy h-8 w-[170px] border-0 bg-muted px-3 shadow-none"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="latest_activity:desc">Latest activity</SelectItem><SelectItem value="critical_date:asc">Nearest critical date</SelectItem><SelectItem value="created_at:desc">Newest</SelectItem><SelectItem value="created_at:asc">Oldest</SelectItem><SelectItem value="name:asc">Deal name</SelectItem><SelectItem value="headline_amount:desc">Headline amount</SelectItem></SelectContent></Select>
            <button type="button" onClick={() => { onAssistantContextChange?.(null); onAssistantOpen?.(); }} className="ui-control-copy h-8 bg-muted px-3 text-foreground">Ask Cyrenza</button>
            {listCapabilities?.can_create_deal && <DropdownMenu>
              <DropdownMenuTrigger asChild><button type="button" className="ui-control-copy flex h-8 items-center gap-1.5 bg-foreground px-3 text-background">New Deal<ChevronDown className="h-3.5 w-3.5" /></button></DropdownMenuTrigger>
              <DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => navigateWorkspace('/deals/new?mode=assistant')}>Create with Cyrenza</DropdownMenuItem><DropdownMenuItem onSelect={() => navigateWorkspace('/deals/new?mode=manual')}>Create manually</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu>}
          </div>
        </div>

        {!workspaceId ? (
          <EmptyState title="No workspace selected" description="Select a workspace to view its Deals." />
        ) : isLoading ? (
          <LoadingRows />
        ) : error ? (
          <EmptyState
            title="Deals unavailable"
            description={error}
            action={<button type="button" onClick={() => void listQuery.refetch()} className="ui-control-copy bg-foreground px-3 py-2 text-background">Try again</button>}
          />
        ) : visibleDeals.length === 0 ? (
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
                    selectDealListView('completed');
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
                  setSavedView('custom');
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
            <div className="min-w-[1500px]">
              <div className="grid grid-cols-[minmax(14rem,1.3fr)_minmax(12rem,1fr)_9rem_9rem_11rem_10rem_9rem_8rem_10rem_9rem_2rem] items-center gap-4 border-b border-border px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                <DealSortButton label="Deal" field="name" sort={dealSort} onSort={toggleDealSort} className="min-w-0 flex-1" />
                <span>Subject / Property</span>
                <span>Deal type</span>
                <span>Stage</span>
                <DealSortButton label="Headline economics" field="headline_amount" sort={dealSort} onSort={toggleDealSort} className="justify-start" />
                <span>Owner</span>
                <span>Current Work</span>
                <span>Attention</span>
                <DealSortButton label="Critical date" field="critical_date" sort={dealSort} onSort={toggleDealSort} className="justify-start" />
                <DealSortButton label="Updated" field="latest_activity" sort={dealSort} onSort={toggleDealSort} className="justify-start" />
                <span />
              </div>

              <div className="divide-y divide-border">
                {visibleDeals.map((deal) => (
                  <div key={deal.deal_id} className="grid grid-cols-[minmax(14rem,1.3fr)_minmax(12rem,1fr)_9rem_9rem_11rem_10rem_9rem_8rem_10rem_9rem_2rem] items-center gap-4 px-3 py-2.5">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigateWorkspace(dealPath(deal.deal_id))}
                        className="group/open block max-w-full text-left focus:outline-none focus-visible:outline-none"
                      >
                        <span className="block truncate text-sm font-normal tracking-[-0.025em] text-foreground group-hover/open:underline group-hover/open:decoration-border group-hover/open:underline-offset-4">
                          {deal.name}
                        </span>
                        {deal.deal_code && <span className="mt-1 block truncate text-xs text-muted-foreground">{deal.deal_code}</span>}
                        {multiPropertyIndicator(deal.metadata) && <span className="mt-1 block truncate text-xs text-muted-foreground">{multiPropertyIndicator(deal.metadata)}</span>}
                      </button>
                    </div>
                    <span className="truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {deal.property?.name || deal.subject_label || 'Subject not established'}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">{dealTypeLabel(deal.deal_type)}</span>
                    <span className="truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground">{dealStageLabel(deal.stage)}</span>
                    <span className="truncate text-xs text-muted-foreground"><span className="block text-foreground">{formatFinancialValue(deal.headline_amount ?? deal.target_price, deal.currency)}</span><span className="mt-1 block">{productFieldLabel(deal.headline_amount_type || '')}</span></span>
                    <span className="truncate text-xs text-muted-foreground">{deal.owner?.name || 'Unassigned'}</span>
                    <span className="truncate text-xs text-muted-foreground">{dealCurrentWorkLabel(deal.metadata)}</span>
                    <span className={`truncate text-xs ${deal.attention.total > 0 ? 'text-foreground' : 'text-muted-foreground'}`}>{dealAttentionLabel(deal.attention, savedView)}</span>
                    <span className="truncate text-xs text-muted-foreground"><span className="block">{formatProductDate(deal.critical_date)}</span>{deal.critical_date_kind && <span className="mt-1 block">{productFieldLabel(deal.critical_date_kind)}</span>}</span>
                    <span className="truncate text-xs text-muted-foreground">{formatProductDate(deal.updated_at || deal.latest_activity_at)}</span>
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
                    {dealListTotal === 0 ? '0' : `${dealOffset + 1}–${dealOffset + visibleDeals.length}`} of {dealListTotal}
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

function dealAttentionLabel(
  attention: { total: number; material: number; open_blocking_issues: number },
  savedView: DealSavedView,
): string {
  if (attention.open_blocking_issues > 0) return 'Blocked';
  if (savedView === 'needs_attention' && attention.total > 0) return 'Your action';
  if (attention.material > 0) return String(attention.material);
  return '';
}

function multiPropertyIndicator(metadata: Record<string, unknown>): string | null {
  const explicitCount = Number(metadata.property_count);
  if (Number.isFinite(explicitCount) && explicitCount > 1) return `${explicitCount} Properties`;
  const additional = metadata.additional_property_ids;
  return Array.isArray(additional) && additional.length > 0 ? `${additional.length + 1} Properties` : null;
}

function dealCurrentWorkLabel(metadata: Record<string, unknown>): string {
  const current = metadata.current_work_title ?? metadata.current_work;
  if (typeof current === 'string' && current.trim()) return current;
  if (current && typeof current === 'object') {
    const title = (current as Record<string, unknown>).title;
    if (typeof title === 'string' && title.trim()) return title;
  }
  return '—';
}

function DetailMetric({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm text-foreground">{value}</p></div>;
}

function EditField({ label, value, onChange, type = 'text', inputMode }: { label: string; value: string; onChange: (value: string) => void; type?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'] }) { return <label className="space-y-1"><span className="text-xs text-muted-foreground">{label}</span><input type={type} inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} className="h-9 w-full bg-muted px-3 text-sm text-foreground outline-none" /></label>; }
