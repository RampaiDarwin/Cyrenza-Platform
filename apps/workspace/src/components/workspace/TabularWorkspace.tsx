import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display/table';
import { tabularApi, type TabularCell } from '@/lib/api/tabular';
import {
  tabularAssistantContext,
  shouldStartTabularConversation,
  type AssistantDealContext,
} from '@/lib/experience/assistant-context';
import { experienceKeys } from '@/lib/experience/query-keys';
import { useAuthStore, useChatStore } from '@/stores';

/**
 * Contract-backed rendering boundary for the canonical Tabular identity.
 *
 * This deliberately preserves the existing plain table presentation. It is
 * not the final Tabular UI; its purpose is to prove that the frontend consumes
 * the single public Tabular contract without Work- or Deal-owned adapters.
 */
export function TabularWorkspace({
  tabularId,
  onAssistantContextChange,
  onAssistantOpen,
}: {
  tabularId: string;
  onAssistantContextChange?: (context: AssistantDealContext | null) => void;
  onAssistantOpen?: () => void;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId) ?? '';
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const currentConversationDealId = useChatStore((state) => (
    state.currentConversationId
      ? state.conversations.get(state.currentConversationId)?.deal_id
      : null
  ));
  const createConversation = useChatStore((state) => state.createConversation);
  const [selectedCellId, setSelectedCellId] = useState<string | null>(null);
  const tableQuery = useQuery({
    queryKey: experienceKeys.tabular.table(workspaceId, tabularId),
    queryFn: () => tabularApi.get(tabularId),
    enabled: Boolean(workspaceId && tabularId),
  });
  const gridQuery = useQuery({
    queryKey: experienceKeys.tabular.grid(workspaceId, tabularId),
    queryFn: () => tabularApi.grid(tabularId, { limit: 100 }),
    enabled: Boolean(workspaceId && tabularId),
  });
  const table = tableQuery.data;
  const grid = gridQuery.data;
  const cellsByPosition = useMemo(() => {
    const index = new Map<string, TabularCell>();
    for (const cell of grid?.cells ?? []) {
      index.set(`${cell.row_id}:${cell.column_id}`, cell);
    }
    return index;
  }, [grid?.cells]);

  useEffect(() => {
    if (!table) return;
    if (shouldStartTabularConversation({
      conversationId: currentConversationId,
      conversationDealId: currentConversationDealId,
      tabularDealId: table.deal_id,
    })) {
      createConversation();
    }
  }, [
    createConversation,
    currentConversationDealId,
    currentConversationId,
    table,
  ]);

  useEffect(() => {
    onAssistantContextChange?.(tabularAssistantContext(
      tabularId,
      table?.deal_id,
      selectedCellId
        ? { kind: 'tabular_cell', ids: [selectedCellId] }
        : undefined,
    ));
    return () => onAssistantContextChange?.(null);
  }, [onAssistantContextChange, selectedCellId, table?.deal_id, tabularId]);

  if (tableQuery.isLoading || gridQuery.isLoading) {
    return (
      <div className="space-y-2 p-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (tableQuery.isError || gridQuery.isError || !table || !grid) {
    return (
      <EmptyState
        title="Tabular unavailable"
        description="This table could not be loaded from its canonical record."
        action={(
          <button
            type="button"
            onClick={() => void Promise.all([tableQuery.refetch(), gridQuery.refetch()])}
            className="ui-control-copy bg-foreground px-3 py-2 text-background"
          >
            Try again
          </button>
        )}
      />
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-col overflow-hidden bg-background">
      <div className="flex h-12 shrink-0 items-center border-b border-border px-4">
        <p className="min-w-0 flex-1 truncate text-sm text-foreground">{table.title}</p>
        {onAssistantOpen && (
          <button
            type="button"
            onClick={onAssistantOpen}
            className="ui-control-copy h-8 px-3 text-muted-foreground hover:text-foreground"
          >
            Assistant
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <Table aria-label={table.title} className="min-w-max text-left">
          <TableHeader>
            <TableRow>
              <TableHead className="h-9 w-10 px-2 text-right">#</TableHead>
              <TableHead className="h-9 min-w-52 px-3">{table.row_subject_type}</TableHead>
              {grid.columns.map((column) => (
                <TableHead key={column.id} className="h-9 min-w-44 px-3">
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {grid.rows.map((row, rowIndex) => (
              <TableRow key={row.id}>
                <TableCell className="h-9 px-2 text-right text-xs text-muted-foreground">
                  {rowIndex + 1}
                </TableCell>
                <TableCell className="h-9 px-3 text-sm text-foreground">{row.label}</TableCell>
                {grid.columns.map((column) => {
                  const cell = cellsByPosition.get(`${row.id}:${column.id}`);
                  const selected = cell?.id === selectedCellId;
                  return (
                    <TableCell
                      key={column.id}
                      className={`h-9 px-3 text-sm ${selected ? 'bg-muted' : ''}`}
                    >
                      <button
                        type="button"
                        disabled={!cell}
                        onClick={() => setSelectedCellId(cell?.id ?? null)}
                        className="block h-full w-full truncate text-left disabled:cursor-default"
                      >
                        {cell?.display_value ?? '—'}
                      </button>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
