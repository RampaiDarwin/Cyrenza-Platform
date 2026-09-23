import { useCallback, useDeferredValue, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, MoreHorizontal } from 'lucide-react';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import { creApi, type DealStatus, type DealType } from '@/lib/api/cre';
import { notify } from '@/lib/notify';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import {
  dealAssistantContext,
  dealListQueryOptions,
  dealQueryOptions,
  shouldStartDealConversation,
  type AssistantDealContext,
} from '@/lib/experience';
import { dealPath } from '@/lib/product-routes';
import {
  dealStageLabel,
  dealTypeLabel,
  formatProductDate,
  productFieldLabel,
} from '@/lib/product-language';
import { useAuthStore, useChatStore, useUIStore } from '@/stores';
import type { DealListHeaderState, DealListView } from './deal-navigation';
import { DealCreate } from './DealCreate';
import { Session } from './Session';

type DealSortField = 'latest_activity' | 'critical_date' | 'name' | 'headline_amount' | 'created_at';
type DealSavedView = DealListView | 'custom';

const DEAL_TYPES: DealType[] = [
  'acquisition',
  'refinance',
  'debt_placement',
  'development',
  'lease_transaction',
  'disposition',
  'workout',
  'asset_review',
];

export function Deals({
  dealId,
  onDealListHeaderChange,
  onAssistantContextChange,
}: {
  dealId?: string;
  onDealListHeaderChange?: (state: DealListHeaderState | null) => void;
  onAssistantContextChange?: (context: AssistantDealContext | null) => void;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const currentConversationDealId = useChatStore((state) => (
    state.currentConversationId
      ? state.conversations.get(state.currentConversationId)?.deal_id
      : null
  ));
  const createConversation = useChatStore((state) => state.createConversation);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [dealOffset, setDealOffset] = useState(0);
  const [query, setQuery] = useState('');
  const deferredDealQuery = useDeferredValue(query);
  const [status, setStatus] = useState<'all' | DealStatus>('active');
  const [savedView, setSavedView] = useState<DealSavedView>('active');
  const [dealTypeFilter, setDealTypeFilter] = useState<'all' | DealType>('all');
  const [dealSort, setDealSort] = useState<{ field: DealSortField; order: 'asc' | 'desc' }>({
    field: 'latest_activity',
    order: 'desc',
  });
  const [dealActionId, setDealActionId] = useState<string | null>(null);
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
        needs_my_action: savedView === 'needs_attention' || undefined,
        attention_only: savedView === 'needs_attention' || undefined,
        q: normalizedDealQuery.length >= 2 ? normalizedDealQuery : undefined,
        sort: dealSort.field,
        order: dealSort.order,
        offset: dealOffset,
        limit: 50,
      },
    }),
    enabled: Boolean(workspaceId && !dealId),
  });
  const dealQuery = useQuery({
    ...dealQueryOptions({ workspaceId: workspaceId || '', dealId: dealId || '' }),
    enabled: Boolean(workspaceId && dealId),
  });

  useEffect(() => {
    if (!dealId) return;
    if (shouldStartDealConversation({
      conversationId: currentConversationId,
      conversationDealId: currentConversationDealId,
      targetDealId: dealId,
    })) {
      createConversation();
    }
  }, [
    createConversation,
    currentConversationDealId,
    currentConversationId,
    dealId,
  ]);

  useEffect(() => {
    if (!dealId) {
      setBreadcrumbTrail([]);
      onAssistantContextChange?.(null);
      return;
    }
    setBreadcrumbTrail([{ label: dealQuery.data?.deal.name || 'Deal' }]);
    onAssistantContextChange?.(dealAssistantContext(dealId));
  }, [dealId, dealQuery.data?.deal.name, onAssistantContextChange, setBreadcrumbTrail]);

  useEffect(() => {
    onDealListHeaderChange?.(dealId
      ? null
      : {
          activeView: savedView === 'custom' ? null : savedView,
          onViewChange: selectDealListView,
        });
  }, [dealId, onDealListHeaderChange, savedView, selectDealListView]);

  if (dealId) {
    if (dealQuery.isLoading) return <LoadingRows />;
    if (dealQuery.isError || !dealQuery.data) {
      return (
        <EmptyState
          title="Deal unavailable"
          description="This commercial matter could not be loaded."
          action={(
            <button
              type="button"
              onClick={() => void dealQuery.refetch()}
              className="ui-control-copy bg-foreground px-3 py-2 text-background"
            >
              Try again
            </button>
          )}
        />
      );
    }
    return <Session initialAssistantContext={dealAssistantContext(dealId)} />;
  }

  const visibleDeals = listQuery.data?.deals ?? [];
  const dealListTotal = listQuery.data?.total ?? 0;
  const dealListHasMore = listQuery.data?.has_more ?? false;
  const listCapabilities = listQuery.data?.capabilities;
  const hasNoDeals = dealListTotal === 0 && status === 'all' && !query.trim();
  const hasNoActiveDeals = dealListTotal === 0 && !query.trim() && status === 'active';

  const updateDealArchiveStatus = async (deal: (typeof visibleDeals)[number]) => {
    const nextStatus: DealStatus = deal.status === 'archived' ? 'active' : 'archived';
    setDealActionId(deal.deal_id);
    try {
      await creApi.updateDeal(deal.deal_id, { status: nextStatus });
      await listQuery.refetch();
    } catch (error) {
      notify.error(error instanceof Error ? error.message : 'The Deal could not be updated.');
    } finally {
      setDealActionId(null);
    }
  };

  if (workspaceId && !listQuery.isLoading && !listQuery.isError && hasNoDeals && listCapabilities?.can_create_deal) {
    return <DealCreate />;
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full px-6 py-10 md:px-8">
        <div className="mb-6 flex min-w-0 items-center gap-2 overflow-x-auto pb-1">
          <SearchField
            containerClassName="min-w-[14rem] max-w-sm flex-1"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setDealOffset(0);
            }}
            placeholder="Find a Deal"
            aria-label="Find a Deal"
          />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Select value={dealTypeFilter} onValueChange={(value) => {
              setDealTypeFilter(value as 'all' | DealType);
              setDealOffset(0);
            }}>
              <SelectTrigger aria-label="Deal type" className="ui-control-copy h-8 w-[155px] border-0 bg-muted px-3 shadow-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Deal types</SelectItem>
                {DEAL_TYPES.map((value) => (
                  <SelectItem key={value} value={value}>{dealTypeLabel(value)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={`${dealSort.field}:${dealSort.order}`} onValueChange={(value) => {
              const [field, order] = value.split(':') as [DealSortField, 'asc' | 'desc'];
              setDealSort({ field, order });
              setDealOffset(0);
            }}>
              <SelectTrigger aria-label="Sort Deals" className="ui-control-copy h-8 w-[170px] border-0 bg-muted px-3 shadow-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest_activity:desc">Latest activity</SelectItem>
                <SelectItem value="critical_date:asc">Nearest critical date</SelectItem>
                <SelectItem value="created_at:desc">Newest</SelectItem>
                <SelectItem value="created_at:asc">Oldest</SelectItem>
                <SelectItem value="name:asc">Deal name</SelectItem>
              </SelectContent>
            </Select>
            {listCapabilities?.can_create_deal && (
              <button
                type="button"
                onClick={() => navigateWorkspace('/deals/new')}
                className="ui-control-copy flex h-8 items-center gap-1.5 bg-foreground px-3 text-background"
              >
                New Deal <ChevronDown className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {!workspaceId ? (
          <EmptyState title="No workspace selected" description="Select a workspace to view its Deals." />
        ) : listQuery.isLoading ? (
          <LoadingRows />
        ) : listQuery.isError ? (
          <EmptyState
            title="Deals unavailable"
            description="Deals could not be loaded."
            action={(
              <button type="button" onClick={() => void listQuery.refetch()} className="ui-control-copy bg-foreground px-3 py-2 text-background">
                Try again
              </button>
            )}
          />
        ) : visibleDeals.length === 0 ? (
          <EmptyState
            title={hasNoActiveDeals ? 'No active Deals' : 'No Deals match this view'}
            description={hasNoActiveDeals
              ? 'Completed and archived commercial matters remain available.'
              : 'Clear the current search and filters to view all Deals.'}
          />
        ) : (
          <>
            <Table variant="register" aria-label="Deals" className="min-w-[940px] table-fixed text-left">
              <TableHeader>
                <TableRow className="text-xs text-muted-foreground hover:bg-transparent">
                  <TableHead className="h-8 w-[27%] px-3 py-0">Deal</TableHead>
                  <TableHead className="h-8 w-[23%] px-3 py-0">Subject</TableHead>
                  <TableHead className="h-8 w-[16%] px-3 py-0">Deal type</TableHead>
                  <TableHead className="h-8 w-[14%] px-3 py-0">Stage</TableHead>
                  <TableHead className="h-8 w-[16%] px-3 py-0">Critical date</TableHead>
                  <TableHead className="h-8 w-10 p-0"><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleDeals.map((deal) => {
                  const criticalDate = deal.critical_date
                    ? `${formatProductDate(deal.critical_date)}${deal.critical_date_kind ? ` · ${productFieldLabel(deal.critical_date_kind)}` : ''}`
                    : '—';
                  const subject = deal.property?.name || deal.subject_label || 'Not yet established';
                  return (
                    <TableRow key={deal.deal_id} className="group text-sm">
                      <TableCell className="h-[38px] px-3 py-0">
                        <button type="button" onClick={() => navigateWorkspace(dealPath(deal.deal_id))} className="block max-w-full truncate text-left hover:underline">
                          {deal.name}
                        </button>
                      </TableCell>
                      <TableCell className="h-[38px] truncate px-3 py-0 text-muted-foreground">{subject}</TableCell>
                      <TableCell className="h-[38px] px-3 py-0 text-xs text-muted-foreground">{dealTypeLabel(deal.deal_type)}</TableCell>
                      <TableCell className="h-[38px] px-3 py-0 text-xs text-muted-foreground">{dealStageLabel(deal.stage)}</TableCell>
                      <TableCell className="h-[38px] truncate px-3 py-0 text-xs text-muted-foreground">{criticalDate}</TableCell>
                      <TableCell className="h-[38px] p-0 pr-1">
                        {listCapabilities?.can_edit_deal && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button type="button" disabled={dealActionId === deal.deal_id} aria-label={`Actions for ${deal.name}`} className="flex h-7 w-7 items-center justify-center text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                                <MoreHorizontal className="h-4 w-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => void updateDealArchiveStatus(deal)}>
                                {deal.status === 'archived' ? 'Restore Deal' : 'Archive Deal'}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {(dealOffset > 0 || dealListHasMore) && (
              <div className="flex items-center justify-between py-3 text-xs text-muted-foreground">
                <span>{dealOffset + 1}–{dealOffset + visibleDeals.length} of {dealListTotal}</span>
                <div className="flex items-center gap-2">
                  <button type="button" disabled={dealOffset === 0} onClick={() => setDealOffset((current) => Math.max(0, current - 50))}>Previous</button>
                  <button type="button" disabled={!dealListHasMore} onClick={() => setDealOffset((current) => current + 50)}>Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function LoadingRows() {
  return (
    <div className="space-y-2 p-6">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
