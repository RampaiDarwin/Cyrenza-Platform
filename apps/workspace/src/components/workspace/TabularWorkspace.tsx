import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, ArrowLeft, CaretUpDown as ChevronsUpDown, Calculator } from '@phosphor-icons/react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/data-display/table';
import { tabularApi, type TabularCell, type TabularGrid, type TabularSummary } from '@/lib/api/tabular';
import {
  tabularAssistantContext,
  type AssistantDealContext,
} from '@/lib/experience/assistant-context';
import { experienceKeys } from '@/lib/experience/query-keys';
import { useAuthStore, useChatStore } from '@/stores';
import { useUIStore } from '@/stores';
import { useTabularLive } from '@/hooks/useTabularLive';
import { ApiError } from '@/lib/api/errors';
import { tabularSourceLocation } from '@/lib/source-location';
import { navigateWorkspace } from '@/lib/workspace-navigation';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/overlay/popover';

type SortDirection = 'ascending' | 'descending';

function columnIsNumeric(dataType?: string) {
  return ['number', 'integer', 'decimal', 'money', 'currency', 'percent', 'percentage', 'cap_rate', 'ltv', 'debt_yield', 'ratio', 'dscr', 'area', 'rent_per_area', 'duration'].includes((dataType || '').toLowerCase());
}

function formatCellValue(value: unknown, column: { data_type?: string; format_config?: Record<string, unknown> }, displayValue?: string | null): string {
  if (value === null || value === undefined || value === '') return '—';
  const dataType = (column.data_type || '').toLowerCase();
  const config = column.format_config || {};
  if (dataType === 'date' && typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value) {
      return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
    }
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (displayValue && !config.currency && !/^-?\d+(\.\d+)?$/.test(displayValue.trim())) return displayValue;
  const numeric = typeof value === 'number' ? value
    : typeof value === 'string' && columnIsNumeric(dataType) && /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : null;
  if (numeric === null) return displayValue || String(value);
  if (!Number.isFinite(numeric)) return 'Not established';
  const declaredPrecision = typeof config.maximum_fraction_digits === 'number'
    ? config.maximum_fraction_digits
    : typeof config.decimal_places === 'number' ? config.decimal_places : 2;
  const maximumFractionDigits = Number.isFinite(declaredPrecision) ? Math.min(20, Math.max(0, Math.trunc(declaredPrecision))) : 2;
  const currency = typeof config.currency === 'string' ? config.currency.toUpperCase() : null;
  if (currency) {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'code', maximumFractionDigits }).format(numeric);
    } catch {
      // An invalid contract currency remains a plain number instead of being guessed.
    }
  }
  if (['percent', 'percentage', 'cap_rate', 'ltv', 'debt_yield'].includes(dataType) || config.unit === '%') {
    return new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits }).format(numeric);
  }
  const formatted = new Intl.NumberFormat('en-US', { maximumFractionDigits }).format(numeric);
  if (['ratio', 'dscr'].includes(dataType)) return `${formatted}x`;
  const unit = typeof config.unit === 'string' && config.unit !== '%' ? config.unit : null;
  return unit ? `${formatted} ${unit}` : formatted;
}

function sourceLocation(source: TabularCell['sources'][number]): string {
  const parts = [
    source.page_number ? `Page ${source.page_number}` : null,
    source.sheet_name ? `Sheet ${source.sheet_name}` : null,
    source.cell_range ? `Cell ${source.cell_range}` : null,
    source.table_name ? `Table ${source.table_name}` : null,
  ].filter(Boolean);
  return parts.join(' · ');
}

function calculationDefinition(calculation?: Record<string, unknown>): string | null {
  if (!calculation) return null;
  for (const key of ['description', 'expression', 'formula']) {
    const value = calculation[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

/** The canonical table, with the same Assistant and recorded source/basis inspection. */
export function TabularWorkspace({
  tabularId,
  onAssistantContextChange,
  onAssistantOpen,
  isActive = true,
  controlledFixture,
  canvasSidebarSlot = false,
}: {
  tabularId: string;
  onAssistantContextChange?: (context: AssistantDealContext | null) => void;
  onAssistantOpen?: () => void;
  isActive?: boolean;
  /** Standalone development story data; no API, identity, or subscription. */
  controlledFixture?: { table: TabularSummary; grid: TabularGrid; state?: 'ready' | 'interrupted' | 'revoked' };
  /** Keep the stationary toggle clear when the sidebar is hidden. */
  canvasSidebarSlot?: boolean;
}) {
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId) ?? '';
  const [selectedCellId, setSelectedCellId] = useState<string | null>(null);
  const [inspectOpen, setInspectOpen] = useState(false);
  const [returnPath, setReturnPath] = useState<string | null>(null);
  const [sort, setSort] = useState<{ columnId: string; direction: SortDirection } | null>(null);
  const [page, setPage] = useState({ table: tabularId, workspace: workspaceId, offset: 0 });
  const offset = page.table === tabularId && page.workspace === workspaceId ? page.offset : 0;
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const selectedDocument = useUIStore((state) => state.workspaceUI.selectedDocument);
  const setSelectedDocument = useUIStore((state) => state.setSelectedDocument);
  const setShowDocPanel = useUIStore((state) => state.setShowDocPanel);
  const setShowCitationPanel = useUIStore((state) => state.setShowCitationPanel);
  const enabled = Boolean(!controlledFixture && isActive && workspaceId && tabularId);
  useEffect(() => {
    const parameters = new URLSearchParams(window.location.search);
    const supplied = parameters.get('return_to');
    const conversationId = parameters.get('conversation');
    if (supplied?.startsWith('/')) {
      const target = new URL(supplied, window.location.origin);
      if (target.origin === window.location.origin
          && (target.pathname === '/home' || target.pathname.startsWith('/deals/') || target.pathname.startsWith('/collections/'))) {
        setReturnPath(`${target.pathname}${target.search}${target.hash}`);
        return;
      }
    }
    setReturnPath(conversationId ? `/home?conversation=${encodeURIComponent(conversationId)}` : null);
  }, [tabularId]);
  const live = useTabularLive(workspaceId, tabularId, enabled);
  const tableQuery = useQuery({
    queryKey: experienceKeys.tabular.table(workspaceId, tabularId),
    queryFn: ({ signal }) => tabularApi.get(tabularId, signal),
    enabled,
    retry: false,
    refetchOnReconnect: false,
  });
  const gridQuery = useQuery({
    queryKey: [...experienceKeys.tabular.grid(workspaceId, tabularId), offset, sort?.columnId, sort?.direction],
    queryFn: ({ signal }) => sort
      ? tabularApi.queryGrid(tabularId, { limit: 100, offset, sorts: [{ column_id: sort.columnId, direction: sort.direction }] }, signal)
      : tabularApi.grid(tabularId, { limit: 100, offset }, signal),
    enabled,
    retry: false,
    refetchOnReconnect: false,
  });
  const table = controlledFixture?.table ?? tableQuery.data;
  const grid = controlledFixture?.grid ?? gridQuery.data;
  useEffect(() => {
    if (!isActive) return;
    const denied = controlledFixture?.state === 'revoked' || live.error?.error_code === 'ACCESS_REVOKED' || [tableQuery.error, gridQuery.error].some((error) => error instanceof ApiError && (error.status === 403 || error.status === 404));
    if (!denied) return;
    if (selectedDocument?.sourceTableId === tabularId) {
      setSelectedDocument(null);
      setShowDocPanel(false);
    }
    const state = useChatStore.getState();
    const current = state.currentConversationId ? state.conversations.get(state.currentConversationId) : null;
    if (current?.tabular_id === tabularId) {
      state.removeUnavailableConversation(current.id);
    }
  }, [isActive, tabularId, tableQuery.error, gridQuery.error, live.error, controlledFixture?.state, selectedDocument, setSelectedDocument, setShowDocPanel]);
  const correctWorkspace = Boolean(controlledFixture || !table?.workspace_id || table.workspace_id === workspaceId);
  useEffect(() => {
    if (grid && offset > 0 && offset >= grid.total_rows) {
      setPage({ table: tabularId, workspace: workspaceId, offset: Math.max(0, Math.ceil(grid.total_rows / 100) - 1) * 100 });
    }
  }, [grid, offset, tabularId, workspaceId]);
  useEffect(() => {
    setSelectedCellId(null);
  }, [tabularId, workspaceId, offset]);
  const cellsByPosition = useMemo(() => {
    const index = new Map<string, TabularCell>();
    for (const cell of grid?.cells ?? []) {
      index.set(`${cell.row_id}:${cell.column_id}`, cell);
    }
    return index;
  }, [grid?.cells]);
  const selectedCell = useMemo(
    () => grid?.cells.find((cell) => cell.id === selectedCellId) ?? null,
    [grid?.cells, selectedCellId],
  );
  useEffect(() => {
    if (grid && selectedCellId && !selectedCell) setSelectedCellId(null);
  }, [grid, selectedCellId, selectedCell]);
  const selectedColumn = useMemo(
    () => grid?.columns.find((column) => column.id === selectedCell?.column_id) ?? null,
    [grid?.columns, selectedCell?.column_id],
  );
  const selectedRow = useMemo(
    () => grid?.rows.find((row) => row.id === selectedCell?.row_id) ?? null,
    [grid?.rows, selectedCell?.row_id],
  );
  const selectedCalculation = calculationDefinition(selectedColumn?.calculation);
  const selectedDependencies = selectedColumn
    ? [
        ...(selectedColumn.dependency_column_ids || []).map((id) => grid?.columns.find((column) => column.id === id)?.label),
        ...(selectedColumn.dependency_column_keys || []).map((key) => grid?.columns.find((column) => column.key === key)?.label),
      ].filter((value, index, values) => values.indexOf(value) === index)
        .filter((value): value is string => Boolean(value))
    : [];

  const inspection = selectedCell && selectedColumn && selectedRow && <section aria-label="Selected cell details">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{selectedRow.label} · {selectedColumn.label}</p>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-foreground">{selectedCell.value != null ? formatCellValue(selectedCell.value, selectedColumn, selectedCell.display_value) : selectedCell.display_value || 'Not established'}</p>
      </div>
      <button type="button" onClick={() => setInspectOpen(false)} className="ui-control-copy text-xs text-muted-foreground">Close</button>
    </div>
    {selectedCell.is_stale && <p className="mt-3 text-xs text-muted-foreground">Its evidence has changed. Ask the Assistant to update this value before relying on it.</p>}
    {selectedCell.error && <p className="mt-3 text-xs text-destructive">{selectedCell.error}</p>}
    <p className="mt-3 whitespace-pre-wrap text-sm">{selectedCell.basis || 'No explanation was recorded for this value.'}</p>
    {selectedCell.result_kind === 'calculation' && <div className="mt-2 text-xs text-muted-foreground">
      <p className="flex items-center gap-1.5"><Calculator className="h-3.5 w-3.5" />How this value was calculated</p>
      {(selectedCalculation || selectedDependencies.length > 0) && <details className="mt-1">
        <summary className="cursor-pointer">Calculation details</summary>
        {selectedCalculation && <p className="mt-1">Method: {selectedCalculation}</p>}
        {selectedDependencies.length > 0 && <p className="mt-1">Inputs: {selectedDependencies.join(', ')}</p>}
      </details>}
    </div>}
    {selectedCell.sources.length > 0 ? <ul className="mt-3 space-y-3 border-t border-border pt-3">
      {selectedCell.sources.map((source, index) => <li key={source.id || `${source.source_id}-${index}`}>
        <button type="button" disabled={!source.vault_file_id} className="ui-control-copy max-w-full truncate text-left text-sm hover:underline disabled:no-underline"
          onClick={() => { setInspectOpen(false); openExactSource(source); }}>{source.filename || source.label}</button>
        <p className="mt-0.5 text-xs text-muted-foreground">{[sourceLocation(source), source.vault_file_version ? `Version ${source.vault_file_version}` : null].filter(Boolean).join(' · ')}</p>
        {source.quoted_text && <p className="mt-1 line-clamp-3 text-xs text-muted-foreground">“{source.quoted_text}”</p>}
        {!source.vault_file_id && <p className="text-xs text-muted-foreground">This source cannot be opened from the available reference.</p>}
      </li>)}
    </ul> : <p className="mt-3 text-xs text-muted-foreground">No source was recorded for this cell.</p>}
    {onAssistantOpen && <button type="button" className="mt-3 text-xs underline underline-offset-2" onClick={() => { setInspectOpen(false); onAssistantOpen(); }}>Ask about this cell</button>}
  </section>;

  const toggleSort = (columnId: string) => {
    setPage({ table: tabularId, workspace: workspaceId, offset: 0 });
    setSort((current) => current?.columnId !== columnId
      ? { columnId, direction: 'ascending' }
      : current.direction === 'ascending'
        ? { columnId, direction: 'descending' }
        : null);
  };

  const openExactSource = (source: TabularCell['sources'][number]) => {
    if (!source.vault_file_id) return;
    setShowCitationPanel(false);
    openDocPanel({
      artifact_id: source.vault_file_id,
      type: 'SOURCE',
      title: source.filename || source.label,
      content: '',
      format: '',
      source: 'vault',
      fileId: source.vault_file_id,
      view: 'preview',
      sourceLocation: tabularSourceLocation(source),
      sourceTableId: tabularId,
    });
  };

  useEffect(() => {
    if (!isActive || !table || !correctWorkspace || (live.error && !live.error.recoverable)) return;
    onAssistantContextChange?.(tabularAssistantContext(
      tabularId,
      table?.deal_id,
      selectedCell
        ? { kind: 'tabular_cell', ids: [selectedCell.id] }
        : undefined,
      (() => {
        const parameters = new URLSearchParams(window.location.search);
        const id = parameters.get('conversation') || useChatStore.getState().currentConversationId;
        const origin = id ? useChatStore.getState().conversations.get(id) : null;
        return { conversation_id: id && !id.startsWith('temp-') ? id : null,
          collection_id: parameters.get('collection') || origin?.collection_id || null };
      })(),
    ));
    return () => onAssistantContextChange?.(null);
  }, [onAssistantContextChange, selectedCell, table?.deal_id, tabularId, isActive, table, correctWorkspace, live.error]);

  if (!live.error && !tableQuery.isError && !gridQuery.isError && (tableQuery.isLoading || gridQuery.isLoading)) {
    return (
      <div role="status" aria-label="Loading table" className="h-full overflow-hidden p-4">
        <Skeleton className="mb-5 h-5 w-52" />
        <div className="min-w-[32rem]">
          {Array.from({ length: 7 }, (_, row) => <div key={row} className="grid grid-cols-4 gap-6 border-b border-border/60 px-3 py-3">
            {Array.from({ length: 4 }, (_, column) => <Skeleton key={column} className={`h-4 ${row === 0 ? 'w-24' : column === 0 ? 'w-32' : 'w-16'}`} />)}
          </div>)}
        </div>
      </div>
    );
  }

  const accessDenied = [tableQuery.error, gridQuery.error].some(error => error instanceof ApiError && [401, 403, 404, 410].includes(error.status || 0));
  const cannotShowResults = controlledFixture?.state === 'revoked' || accessDenied || Boolean(live.error && !live.error.recoverable);
  const refreshFailed = controlledFixture?.state === 'interrupted' || Boolean(live.error || tableQuery.isError || gridQuery.isError);
  if (cannotShowResults || !table || !grid || !correctWorkspace) {
    return (
      <EmptyState
        title="Tabular unavailable"
        description="This table could not be loaded. It may no longer be available to you."
        action={(
          <button
            type="button"
            onClick={() => { live.retry(); void tableQuery.refetch(); void gridQuery.refetch(); }}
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
      <div className={`flex h-[52px] shrink-0 items-center border-b border-border pr-4 pt-[3px] ${canvasSidebarSlot ? 'pl-[42px]' : 'pl-4'}`}>
        {returnPath && <button type="button" aria-label="Back to conversation" title="Back to conversation" onClick={() => navigateWorkspace(returnPath)}
          className="ui-control-copy mr-2 flex h-8 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        </button>}
        <p className="min-w-0 flex-1 truncate text-sm text-foreground">{table.title}</p>
        <span className="mx-2 shrink-0 text-xs text-muted-foreground">{grid.total_rows} {grid.total_rows === 1 ? 'row' : 'rows'}</span>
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
      {refreshFailed && <div role="status" className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-2 text-sm">
        <p className="flex-1">Updates are interrupted. Showing the last retrieved values; they may be out of date.</p>
        <button type="button" className="shrink-0 underline" onClick={() => { live.retry(); void tableQuery.refetch(); void gridQuery.refetch(); }}>Reconnect</button>
      </div>}
      <div className="min-h-0 flex-1 overflow-auto">
        <table aria-label={table.title} className="w-full min-w-max caption-bottom text-left text-sm">
          <TableHeader>
            <TableRow className="transition-none hover:bg-transparent">
              <TableHead className="sticky top-0 z-20 h-9 w-10 bg-background px-2 text-right">#</TableHead>
              <TableHead className="sticky left-0 top-0 z-30 h-10 min-w-44 bg-background px-3">{grid.tabular.subject_label || table.subject_label || table.row_subject_type.replace(/_/g, ' ')}</TableHead>
              {grid.columns.map((column) => (
                <TableHead key={column.id} aria-sort={sort?.columnId === column.id ? sort.direction : 'none'} className={`sticky top-0 z-20 h-10 min-w-28 bg-background px-3 ${columnIsNumeric(column.data_type) ? 'text-right' : ''}`}>
                  <button
                    type="button"
                    aria-label={`Sort by ${column.label}`}
                    aria-pressed={sort?.columnId === column.id}
                    onClick={() => toggleSort(column.id)}
                    className={`ui-control-copy group inline-flex h-full w-full items-center gap-1.5 ${columnIsNumeric(column.data_type) ? 'justify-end' : 'justify-start'} text-foreground`}
                  >
                    <span>{column.label}{Boolean(column.format_config?.currency || column.format_config?.unit) && <span className="block text-xs font-normal text-muted-foreground">{[column.format_config?.currency, column.format_config?.unit].filter(Boolean).map(String).join(' · ')}</span>}</span>
                    {sort?.columnId !== column.id ? <ChevronsUpDown className="h-3 w-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" /> : sort.direction === 'ascending' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {grid.rows.map((row, rowIndex) => (
              <TableRow key={row.id} className="transition-none hover:bg-transparent">
                <TableCell className="h-9 px-2 py-0 text-right text-xs text-muted-foreground">
                  {offset + rowIndex + 1}
                </TableCell>
                <TableCell className="sticky left-0 z-10 h-9 max-w-72 bg-background px-3 py-0 text-sm text-foreground"><span className="block truncate" title={row.label}>{row.label}</span></TableCell>
                {grid.columns.map((column) => {
                  const cell = cellsByPosition.get(`${row.id}:${column.id}`);
                  const selected = cell?.id === selectedCellId;
                  const hasValue = cell?.display_value != null && cell.display_value !== '' || cell?.value != null && cell.value !== '';
                  const failed = cell?.execution_status === 'failed';
                  const updating = ['pending', 'running', 'processing', 'queued'].includes(cell?.execution_status || '');
                  const valueLabel = hasValue ? formatCellValue(cell?.value, column, cell?.display_value) : failed ? 'Unavailable' : updating ? 'Updating' : 'Not established';
                  return (
                    <TableCell
                      key={column.id}
                      className={`h-9 px-3 py-0 text-sm text-foreground ${selected ? 'bg-muted ring-1 ring-inset ring-foreground/50' : ''}`}
                    >
                      <Popover open={selected && inspectOpen} onOpenChange={(open) => { if (cell && open) { setSelectedCellId(cell.id); setInspectOpen(true); } else if (selected) setInspectOpen(false); }}>
                      <PopoverTrigger asChild><button
                        type="button"
                        disabled={!cell && !onAssistantOpen}
                        aria-label={!cell ? `Ask Assistant about ${row.label} · ${column.label}` : undefined}
                        aria-pressed={selected}
                        title={failed ? 'The answer could not be established from its sources. Ask the Assistant to explain or try again.' : cell?.is_stale ? 'The basis of this answer has changed. Ask the Assistant to update it before relying on it.' : valueLabel}
                        onClick={() => cell ? setSelectedCellId(cell.id) : onAssistantOpen?.()}
                        className={`flex min-h-9 w-full items-center gap-2 ${columnIsNumeric(column.data_type) ? 'justify-end text-right tabular-nums' : 'text-left'} disabled:cursor-default`}
                      >
                        <span className={columnIsNumeric(column.data_type) ? 'max-w-72 truncate' : 'line-clamp-2 max-w-[26rem] break-words py-1'}>{valueLabel}</span>
                        {cell?.is_stale && <span className="shrink-0 text-xs text-amber-700 dark:text-amber-400">Out of date</span>}
                        {failed && hasValue && <span className="shrink-0 text-xs text-muted-foreground">Unavailable</span>}
                        {updating && hasValue && <span className="shrink-0 text-xs text-muted-foreground">Updating</span>}
                      </button></PopoverTrigger>
                      {selected && <PopoverContent align="start" sideOffset={6} className="max-h-[min(26rem,70vh)] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto p-4">{inspection}</PopoverContent>}
                      </Popover>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </table>
        {grid.total_rows === 0 && <p className="p-4 text-sm text-muted-foreground">No rows yet. Tell the Assistant what you need established.</p>}
      </div>
      {grid.total_rows > 100 && (
        <nav aria-label="Table pages" className="flex h-10 shrink-0 items-center justify-end gap-4 border-t border-border px-4 text-xs">
          <span>{offset + 1}–{Math.min(offset + grid.rows.length, grid.total_rows)} of {grid.total_rows}</span>
          <button type="button" disabled={offset === 0 || gridQuery.isFetching} onClick={() => setPage({ table: tabularId, workspace: workspaceId, offset: Math.max(0, offset - 100) })} className="disabled:opacity-40">Previous</button>
          <button type="button" disabled={offset + 100 >= grid.total_rows || gridQuery.isFetching} onClick={() => setPage({ table: tabularId, workspace: workspaceId, offset: offset + 100 })} className="disabled:opacity-40">Next</button>
        </nav>
      )}
    </div>
  );
}
