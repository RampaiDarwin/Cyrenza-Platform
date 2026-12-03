import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { Skeleton } from '@/components/ui/primitives/skeleton';
import { type DealType } from '@/lib/api/cre';
import { chatApi } from '@/lib/api/chat';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import {
  dealAssistantContext,
  dealListQueryOptions,
  dealQueryOptions,
  type AssistantDealContext,
} from '@/lib/experience';
import { dealPath } from '@/lib/product-routes';
import {
  dealTypeLabel,
} from '@/lib/product-language';
import { useAuthStore, useChatStore, useUIStore } from '@/stores';
import { Session } from './Session';
import { DealSharing } from './DealSharing';

type DealSortField = 'latest_activity' | 'name' | 'created_at';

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
  onAssistantContextChange,
  isActive = true,
}: {
  dealId?: string;
  onAssistantContextChange?: (context: AssistantDealContext | null) => void;
  isActive?: boolean;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const [conversationState, setConversationState] = useState<{
    key: string; status: 'loading' | 'ready' | 'failed';
  } | null>(null);
  const [resumeAttempt, setResumeAttempt] = useState(0);
  const dealDraft = useRef<{ key: string; id: string } | null>(null);
  const setBreadcrumbTrail = useUIStore((state) => state.setBreadcrumbTrail);
  const [dealOffset, setDealOffset] = useState(0);
  const [query, setQuery] = useState('');
  const deferredDealQuery = useDeferredValue(query);
  const [dealTypeFilter, setDealTypeFilter] = useState<'all' | DealType>('all');
  const [dealSort, setDealSort] = useState<{ field: DealSortField; order: 'asc' | 'desc' }>({
    field: 'latest_activity',
    order: 'desc',
  });
  const normalizedDealQuery = deferredDealQuery.trim();
  const listQuery = useQuery({
    ...dealListQueryOptions({
      workspaceId: workspaceId || '',
      params: {
        all_statuses: true,
        deal_type: dealTypeFilter === 'all' ? undefined : dealTypeFilter,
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
    if (!dealId || !isActive || !workspaceId) return;
    const key = `${workspaceId}:${dealId}`;
    const state = useChatStore.getState();
    const current = state.currentConversationId
      ? state.conversations.get(state.currentConversationId)
      : null;
    if (state.streaming.isStreaming && current?.deal_id === dealId) {
      setConversationState({ key, status: 'ready' });
      return;
    }
    if (dealDraft.current?.key === key && dealDraft.current.id === state.currentConversationId) {
      setConversationState({ key, status: 'ready' });
      return;
    }
    let cancelled = false;
    setConversationState({ key, status: 'loading' });
    const preferredConversationId = new URLSearchParams(window.location.search).get('conversation');
    const restore = preferredConversationId
      ? chatApi.getConversation(preferredConversationId).then(({ conversation }) => {
          if (conversation.deal_id !== dealId) {
            throw new Error('This conversation does not belong to the opened Deal.');
          }
          return conversation;
        })
      : chatApi.listConversations(1, 1, { workspace_id: workspaceId, deal_id: dealId })
          .then(({ items }) => items[0]);
    void restore
      .then((found) => {
        if (cancelled || useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
        const store = useChatStore.getState();
        if (found) {
          const conversations = new Map(store.conversations);
          const existing = conversations.get(found.id);
          conversations.set(found.id, {
            ...existing,
            ...found,
            messages: [],
            is_pinned: existing?.is_pinned ?? false,
            metadata: { ...existing?.metadata, total_messages: found.message_count },
          });
          useChatStore.setState({ conversations });
          if (store.currentConversationId !== found.id) store.selectConversation(found.id);
          else void store.fetchMessages(found.id);
        } else {
          const id = store.createConversation();
          dealDraft.current = { key, id };
        }
        setConversationState({ key, status: 'ready' });
      })
      .catch(() => {
        if (!cancelled) setConversationState({ key, status: 'failed' });
      });
    return () => { cancelled = true; };
  }, [dealId, isActive, workspaceId, resumeAttempt]);

  useEffect(() => {
    if (!isActive) return;
    if (!dealId) {
      setBreadcrumbTrail([]);
      onAssistantContextChange?.(null);
      return;
    }
    setBreadcrumbTrail([{ label: dealQuery.data?.deal.name || 'Deal' }]);
    onAssistantContextChange?.(dealAssistantContext(dealId));
  }, [dealId, dealQuery.data?.deal.name, onAssistantContextChange, setBreadcrumbTrail, isActive]);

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
    const resumeKey = workspaceId ? `${workspaceId}:${dealId}` : null;
    if (conversationState?.key !== resumeKey || conversationState.status === 'loading') return <LoadingRows />;
    if (conversationState.status === 'failed') {
      return <EmptyState title="Conversation unavailable"
        description="The Deal opened, but its conversation could not be restored."
        action={<button type="button" onClick={() => setResumeAttempt((attempt) => attempt + 1)}
          className="ui-control-copy bg-foreground px-3 py-2 text-background">Try again</button>} />;
    }
    return <div className="flex h-full min-h-0 flex-col">
      {dealQuery.data.capabilities.can_share && <div className="flex justify-end px-6 py-1"><DealSharing dealId={dealId} name={dealQuery.data.deal.name} /></div>}
      <div className="min-h-0 flex-1"><Session initialAssistantContext={dealAssistantContext(dealId)} /></div>
    </div>;
  }

  const visibleDeals = listQuery.data?.deals ?? [];
  const dealListTotal = listQuery.data?.total ?? 0;
  const dealListHasMore = listQuery.data?.has_more ?? false;
  const listCapabilities = listQuery.data?.capabilities;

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
                <SelectItem value="created_at:desc">Newest</SelectItem>
                <SelectItem value="created_at:asc">Oldest</SelectItem>
                <SelectItem value="name:asc">Deal name</SelectItem>
              </SelectContent>
            </Select>
            {listCapabilities?.can_bring_deal && (
              <button
                type="button"
                onClick={() => navigateWorkspace('/deals/new')}
                className="ui-control-copy flex h-8 items-center gap-1.5 bg-foreground px-3 text-background"
              >
                Bring a Deal
              </button>
            )}
          </div>
        </div>

        {!workspaceId ? (
          <EmptyState title="Deals unavailable" description="Your account could not be loaded. Reload the page to try again." />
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
            title={query.trim() || dealTypeFilter !== 'all' ? 'No Deals match' : 'No Deals here yet'}
            description={query.trim() || dealTypeFilter !== 'all'
              ? 'Clear the current search or Deal type.'
              : 'Bring an existing commercial matter to Cyrenza when you are ready to work on it.'}
            action={!query.trim() && dealTypeFilter === 'all' && listCapabilities?.can_bring_deal ? (
              <button
                type="button"
                onClick={() => navigateWorkspace('/deals/new')}
                className="ui-control-copy bg-foreground px-3 py-2 text-background"
              >
                Bring a Deal
              </button>
            ) : undefined}
          />
        ) : (
          <>
            <Table variant="register" aria-label="Deals" className="min-w-[680px] table-fixed text-left text-foreground">
              <TableHeader>
                <TableRow className="text-xs text-foreground hover:bg-transparent">
                  <TableHead className="h-8 w-[44%] px-3 py-0 text-foreground">Deal</TableHead>
                  <TableHead className="h-8 w-[34%] px-3 py-0 text-foreground">Property or matter</TableHead>
                  <TableHead className="h-8 w-[22%] px-3 py-0 text-foreground">Deal type</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleDeals.map((deal) => {
                  const subject = deal.property?.name || deal.subject_label || 'Not yet established';
                  return (
                    <TableRow key={deal.deal_id} className="group text-sm">
                      <TableCell className="h-[38px] px-3 py-0">
                        <button type="button" onClick={() => navigateWorkspace(dealPath(deal.deal_id))} className="block max-w-full truncate text-left hover:underline">
                          {deal.name}
                        </button>
                      </TableCell>
                      <TableCell className="h-[38px] truncate px-3 py-0 text-foreground">{subject}</TableCell>
                      <TableCell className="h-[38px] px-3 py-0 text-xs text-foreground">{dealTypeLabel(deal.deal_type)}</TableCell>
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
