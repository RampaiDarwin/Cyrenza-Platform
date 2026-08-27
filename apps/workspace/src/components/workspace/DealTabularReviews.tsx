import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, ExternalLink, Lock, Play, Plus, RotateCw } from 'lucide-react';
import { EmptyState } from '@/components/ui/feedback/empty-state';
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
  creApi,
  streamTabularRun,
  type DealDocument,
  type TabularCellContract,
  type TabularGridContract,
  type TabularReviewContract,
  type TabularRunStreamController,
  type TabularRunStreamState,
} from '@/lib/api';
import { notify } from '@/lib/notify';
import { formatProductNumber } from '@/lib/product-language';

const PAGE_SIZE = 100;

function valueLabel(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return formatProductNumber(value);
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function keyFromLabel(label: string): string {
  const key = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return /^[a-z]/.test(key) ? key : `field_${key || 'value'}`;
}

export function DealTabularReviews({
  dealId,
  workspaceId,
  documents,
  reviewIds,
  initialReviews,
  professionalWorkId,
  onWorkRefresh,
}: {
  dealId: string;
  workspaceId: string;
  documents: DealDocument[];
  reviewIds?: string[];
  initialReviews?: TabularReviewContract[];
  professionalWorkId?: string;
  onWorkRefresh?: () => Promise<unknown>;
}) {
  const [reviews, setReviews] = useState<TabularReviewContract[]>(initialReviews ?? []);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [grid, setGrid] = useState<TabularGridContract | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [query, setQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPurpose, setNewPurpose] = useState('');
  const [rowSubjectType, setRowSubjectType] = useState<'document' | 'document_group' | 'lease' | 'tenant' | 'unit' | 'financial_line' | 'period' | 'lender' | 'bid' | 'draw' | 'report' | 'custom'>('document_group');
  const [columnLabel, setColumnLabel] = useState('');
  const [columnInstruction, setColumnInstruction] = useState('');
  const [columnMode, setColumnMode] = useState<'extraction' | 'analysis' | 'classification' | 'manual' | 'deterministic_calculation' | 'conditional'>('extraction');
  const [rowLabel, setRowLabel] = useState('');
  const [rowDocumentIds, setRowDocumentIds] = useState<string[]>([]);
  const [selectedCellId, setSelectedCellId] = useState<string | null>(null);
  const [cellValue, setCellValue] = useState('');
  const [cellReason, setCellReason] = useState('');
  const [comment, setComment] = useState('');
  const [runState, setRunState] = useState<TabularRunStreamState | null>(null);
  const [runProgress, setRunProgress] = useState('');
  const streamRef = useRef<TabularRunStreamController | null>(null);
  const reviewScopeKey = reviewIds?.join(',') ?? '';

  const selectedReview = reviews.find((review) => review.id === selectedReviewId) ?? null;
  const selectedCell = grid?.cells.find((cell) => cell.id === selectedCellId) ?? null;
  const cellByPosition = useMemo(() => new Map(
    (grid?.cells ?? []).map((cell) => [`${cell.row_id}:${cell.column_id}`, cell]),
  ), [grid?.cells]);
  const documentById = useMemo(
    () => new Map(documents.map((document) => [document.document_id, document])),
    [documents],
  );

  const loadReviews = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await creApi.listTabularReviews(dealId);
      const scopedReviews = reviewIds
        ? response.items.filter((item) => reviewIds.includes(item.id))
        : response.items;
      setReviews(scopedReviews);
      setSelectedReviewId((current) => {
        if (current && scopedReviews.some((item) => item.id === current)) return current;
        return reviewIds && scopedReviews.length === 1 ? scopedReviews[0].id : null;
      });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Tabular Reviews could not be loaded.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadGrid = async (reviewId: string, nextOffset = offset) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await creApi.getTabularGrid(dealId, reviewId, {
        offset: nextOffset,
        limit: PAGE_SIZE,
        search: query.trim() || undefined,
      });
      setGrid(response);
      setReviews((current) => current.map((review) => (
        review.id === response.review.id ? response.review : review
      )));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'This Tabular Review could not be loaded.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialReviews !== undefined) {
      setReviews(initialReviews);
      setSelectedReviewId((current) => {
        if (current && initialReviews.some((item) => item.id === current)) return current;
        return initialReviews.length === 1 ? initialReviews[0].id : null;
      });
      setIsLoading(false);
      return () => streamRef.current?.abort();
    }
    void loadReviews();
    return () => streamRef.current?.abort();
    // The Deal identity owns the review collection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId, initialReviews, reviewScopeKey]);

  useEffect(() => {
    if (!selectedReviewId) {
      setGrid(null);
      setSelectedCellId(null);
      return;
    }
    void loadGrid(selectedReviewId, offset);
    // Search is applied explicitly to avoid firing on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedReviewId, offset]);

  useEffect(() => {
    setCellValue(selectedCell ? valueLabel(selectedCell.value) : '');
    setCellReason('');
  }, [selectedCell]);

  const createReview = async () => {
    if (!newTitle.trim()) return;
    setIsBusy(true);
    try {
      const review = await creApi.createTabularReview(dealId, {
        workspace_id: workspaceId,
        title: newTitle.trim(),
        purpose: newPurpose.trim() || null,
        row_subject_type: rowSubjectType,
        source_strategy: rowSubjectType === 'document_group' ? 'row_grouped' : 'selected',
      });
      if (professionalWorkId) {
        await creApi.attachProfessionalWorkComponent(dealId, professionalWorkId, {
          component_type: 'tabular_review',
          component_id: review.id,
          role: 'primary',
        });
      }
      setReviews((current) => [review, ...current]);
      setSelectedReviewId(review.id);
      setNewTitle('');
      setNewPurpose('');
      setShowCreate(false);
      await onWorkRefresh?.();
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The Tabular Review could not be created.');
    } finally {
      setIsBusy(false);
    }
  };

  const addColumn = async () => {
    if (!selectedReviewId || !columnLabel.trim()) return;
    setIsBusy(true);
    try {
      await creApi.addTabularColumn(dealId, selectedReviewId, {
        key: keyFromLabel(columnLabel),
        label: columnLabel.trim(),
        instruction: columnInstruction.trim() || null,
        mode: columnMode,
        data_type: 'text',
      });
      setColumnLabel('');
      setColumnInstruction('');
      await loadGrid(selectedReviewId);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The column could not be added.');
    } finally {
      setIsBusy(false);
    }
  };

  const addRow = async () => {
    if (!selectedReviewId || !rowLabel.trim() || !selectedReview) return;
    setIsBusy(true);
    try {
      await creApi.addTabularRow(dealId, selectedReviewId, {
        label: rowLabel.trim(),
        record_key: `${keyFromLabel(rowLabel)}_${Date.now()}`,
        subject_type: selectedReview.row_subject_type as typeof rowSubjectType,
        source_document_ids: rowDocumentIds,
      });
      setRowLabel('');
      setRowDocumentIds([]);
      await loadGrid(selectedReviewId);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The row could not be added.');
    } finally {
      setIsBusy(false);
    }
  };

  const updateCell = async () => {
    if (!selectedReviewId || !selectedCell || !cellReason.trim()) return;
    setIsBusy(true);
    try {
      await creApi.updateTabularCell(dealId, selectedReviewId, selectedCell.id, {
        expected_revision: selectedCell.revision_number,
        value: cellValue,
        display_value: cellValue,
        reason: cellReason.trim(),
        review_status: 'reviewed',
      });
      await loadGrid(selectedReviewId);
      notify.success('Cell corrected');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The cell could not be corrected.');
    } finally {
      setIsBusy(false);
    }
  };

  const actOnCell = async (action: 'review' | 'verify' | 'reject' | 'lock' | 'unlock') => {
    if (!selectedReviewId || !selectedCell) return;
    setIsBusy(true);
    try {
      await creApi.reviewTabularCells(dealId, selectedReviewId, {
        action,
        cell_ids: [selectedCell.id],
        note: cellReason.trim() || null,
      });
      await loadGrid(selectedReviewId);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : `The cell could not be ${action}ed.`);
    } finally {
      setIsBusy(false);
    }
  };

  const addComment = async () => {
    if (!selectedReviewId || !selectedCell || !comment.trim()) return;
    setIsBusy(true);
    try {
      await creApi.createTabularComment(dealId, selectedReviewId, {
        cell_id: selectedCell.id,
        row_id: selectedCell.row_id,
        column_id: selectedCell.column_id,
        body: comment.trim(),
      });
      setComment('');
      await loadReviews();
      notify.success('Comment added');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The comment could not be added.');
    } finally {
      setIsBusy(false);
    }
  };

  const runReview = async () => {
    if (!selectedReviewId || !grid) return;
    streamRef.current?.abort();
    setIsBusy(true);
    try {
      const run = await creApi.startTabularRun(dealId, selectedReviewId, {
        idempotency_key: crypto.randomUUID(),
        column_ids: grid.columns.filter((column) => column.mode !== 'manual').map((column) => column.id),
      });
      setRunProgress(`0 of ${run.total_cells}`);
      streamRef.current = streamTabularRun({
        dealId,
        reviewId: selectedReviewId,
        runId: run.id,
        onStateChange: setRunState,
        onEvent: (name, event) => {
          if (event.total_cells !== undefined) {
            setRunProgress(`${event.completed_cells ?? 0} of ${event.total_cells}`);
          }
          if (name === 'run_completed' || name === 'run_cancelled' || name === 'run_failed') {
            setIsBusy(false);
            void loadGrid(selectedReviewId);
          }
        },
        onError: (streamError) => {
          setIsBusy(false);
          notify.error(streamError.message);
        },
      });
    } catch (requestError) {
      setIsBusy(false);
      notify.error(requestError instanceof Error ? requestError.message : 'The review run could not start.');
    }
  };

  const exportReview = async () => {
    if (!selectedReviewId || !selectedReview) return;
    try {
      const blob = await creApi.exportTabularReview(dealId, selectedReviewId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${keyFromLabel(selectedReview.title)}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The review could not be exported.');
    }
  };

  const saveTemplate = async () => {
    if (!selectedReview || !grid || grid.columns.length === 0) return;
    try {
      await creApi.createTabularTemplate({
        workspace_id: workspaceId,
        name: selectedReview.title,
        purpose: selectedReview.purpose,
        instructions: selectedReview.instructions,
        row_subject_type: selectedReview.row_subject_type as typeof rowSubjectType,
        source_strategy: selectedReview.source_strategy as 'selected' | 'all_deal_documents' | 'row_grouped',
        columns: grid.columns.map((column) => ({
          key: column.key,
          label: column.label,
          instruction: column.instruction,
          mode: column.mode,
          data_type: column.data_type,
          is_required: column.is_required,
        })),
      });
      notify.success('Firm template saved');
    } catch (requestError) {
      notify.error(requestError instanceof Error ? requestError.message : 'The template could not be saved.');
    }
  };

  if (isLoading && reviews.length === 0 && !selectedReviewId) {
    return <p className="py-12 text-sm text-muted-foreground">Loading Tabular Reviews…</p>;
  }

  if (!selectedReviewId) {
    return (
      <section>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-normal tracking-[-0.025em] text-foreground">Tabular Reviews</h2>
            <p className="mt-1 text-sm text-muted-foreground">Review Deal evidence across documents in a saved, source-linked grid.</p>
          </div>
          {!reviewIds && (
            <button type="button" onClick={() => setShowCreate((current) => !current)} className="ui-control-copy inline-flex items-center gap-1.5 bg-foreground px-3 py-2 text-background">
              <Plus className="h-3.5 w-3.5" /> New review
            </button>
          )}
        </div>
        {!reviewIds && showCreate && (
          <div className="mb-6 grid gap-3 border-y border-border py-5 md:grid-cols-2">
            <label className="space-y-1"><span className="text-xs text-muted-foreground">Review name</span><input value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="Lease Review — Acquisition Diligence" className="h-9 w-full bg-muted px-3 text-sm outline-none" /></label>
            <label className="space-y-1"><span className="text-xs text-muted-foreground">Rows represent</span><Select value={rowSubjectType} onValueChange={(value) => setRowSubjectType(value as typeof rowSubjectType)}><SelectTrigger className="h-9 border-0 bg-muted"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="document_group">Document groups</SelectItem><SelectItem value="lease">Leases</SelectItem><SelectItem value="tenant">Tenants</SelectItem><SelectItem value="lender">Lenders</SelectItem><SelectItem value="bid">Bids</SelectItem><SelectItem value="report">Reports</SelectItem><SelectItem value="custom">Custom subjects</SelectItem></SelectContent></Select></label>
            <label className="space-y-1 md:col-span-2"><span className="text-xs text-muted-foreground">Professional purpose</span><input value={newPurpose} onChange={(event) => setNewPurpose(event.target.value)} placeholder="Identify current-effective lease terms and decision-moving exceptions." className="h-9 w-full bg-muted px-3 text-sm outline-none" /></label>
            <div className="md:col-span-2"><button type="button" disabled={isBusy || !newTitle.trim()} onClick={() => void createReview()} className="ui-control-copy bg-foreground px-3 py-2 text-background disabled:opacity-40">Create review</button></div>
          </div>
        )}
        {error ? <EmptyState title="Tabular Reviews unavailable" description={error} /> : reviews.length === 0 ? (
          <EmptyState
            title={reviewIds ? 'Review is being prepared' : 'No Tabular Reviews'}
            description={reviewIds
              ? 'Cyrenza will place the saved, source-linked review here as it becomes available.'
              : 'Ask Cyrenza to create a structured review for a recognised CRE purpose.'}
          />
        ) : (
          <div className="border-t border-border">
            {reviews.map((review) => (
              <button key={review.id} type="button" onClick={() => setSelectedReviewId(review.id)} className="flex w-full items-center justify-between gap-5 border-b border-border py-4 text-left">
                <span><span className="block text-sm text-foreground">{review.title}</span><span className="mt-1 block text-xs text-muted-foreground">{review.row_count} rows · {review.column_count} columns · {review.completed_cell_count} completed</span></span>
                <span className="text-xs text-muted-foreground">{review.attention_cell_count > 0 ? `${review.attention_cell_count} need attention` : review.status}</span>
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {!reviewIds && <button type="button" title="Back to Tabular Reviews" onClick={() => setSelectedReviewId(null)} className="ui-control-copy mt-0.5"><ArrowLeft className="h-4 w-4" /></button>}
          <div><h2 className="text-base text-foreground">{selectedReview?.title}</h2><p className="mt-1 text-xs text-muted-foreground">{selectedReview?.purpose || 'Saved Deal evidence review'}</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {runState && <span className="text-xs text-muted-foreground">{runState} · {runProgress}</span>}
          <button type="button" onClick={() => void loadGrid(selectedReviewId)} className="ui-control-copy"><RotateCw className="h-3.5 w-3.5" /></button>
          {!reviewIds && <button type="button" disabled={isBusy || !selectedReview?.capabilities.can_run || !grid?.columns.length} onClick={() => void runReview()} className="ui-control-copy inline-flex items-center gap-1.5 bg-foreground px-3 py-2 text-background disabled:opacity-40"><Play className="h-3.5 w-3.5" /> Review sources</button>}
          <button type="button" disabled={!selectedReview?.capabilities.can_export} onClick={() => void exportReview()} className="ui-control-copy px-2 py-1.5 disabled:opacity-40">Export</button>
          <button type="button" disabled={!selectedReview?.capabilities.can_manage_templates || !grid?.columns.length} onClick={() => void saveTemplate()} className="ui-control-copy px-2 py-1.5 disabled:opacity-40">Save template</button>
        </div>
      </div>

      {!reviewIds && selectedReview?.capabilities.can_edit && (
        <div className="mb-4 grid gap-3 border-y border-border py-4 lg:grid-cols-2">
          <div className="grid gap-2 sm:grid-cols-[1fr_150px]">
            <input value={columnLabel} onChange={(event) => setColumnLabel(event.target.value)} placeholder="New column" className="h-8 bg-muted px-3 text-xs outline-none" />
            <Select value={columnMode} onValueChange={(value) => setColumnMode(value as typeof columnMode)}><SelectTrigger className="h-8 border-0 bg-muted text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="extraction">Extract</SelectItem><SelectItem value="analysis">Analyse</SelectItem><SelectItem value="classification">Classify</SelectItem><SelectItem value="manual">Manual</SelectItem><SelectItem value="deterministic_calculation">Calculate</SelectItem><SelectItem value="conditional">Conditional</SelectItem></SelectContent></Select>
            <input value={columnInstruction} onChange={(event) => setColumnInstruction(event.target.value)} placeholder="What should Cyrenza determine?" className="h-8 bg-muted px-3 text-xs outline-none sm:col-span-2" />
            <button type="button" disabled={isBusy || !columnLabel.trim()} onClick={() => void addColumn()} className="ui-control-copy justify-self-start px-2 py-1">Add column</button>
          </div>
          <div className="space-y-2">
            <input value={rowLabel} onChange={(event) => setRowLabel(event.target.value)} placeholder="New row or document group" className="h-8 w-full bg-muted px-3 text-xs outline-none" />
            {documents.length > 0 && <div className="flex max-h-20 flex-wrap gap-2 overflow-y-auto">{documents.map((document) => <label key={document.document_id} className="flex items-center gap-1 text-xs text-muted-foreground"><input type="checkbox" checked={rowDocumentIds.includes(document.document_id)} onChange={() => setRowDocumentIds((current) => current.includes(document.document_id) ? current.filter((id) => id !== document.document_id) : [...current, document.document_id])} />{document.filename}</label>)}</div>}
            <button type="button" disabled={isBusy || !rowLabel.trim()} onClick={() => void addRow()} className="ui-control-copy px-2 py-1">Add row</button>
          </div>
        </div>
      )}

      <div className="mb-3 flex items-center justify-between gap-3">
        <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void loadGrid(selectedReviewId, 0); }} placeholder="Find in this review" className="h-8 w-full max-w-xs bg-muted px-3 text-xs outline-none" />
        <span className="text-xs text-muted-foreground">{grid?.total_rows ?? 0} rows</span>
      </div>

      {error ? <EmptyState title="Review unavailable" description={error} /> : isLoading || !grid ? <p className="py-12 text-sm text-muted-foreground">Loading review…</p> : grid.rows.length === 0 ? <EmptyState title="No rows in this review" description="Add a row and its Deal sources, then add the columns the work requires." /> : (
        <div className="overflow-x-auto border-t border-border">
          <Table className="min-w-[900px]">
            <TableHeader><TableRow><TableHead className="min-w-52">Subject</TableHead>{grid.columns.map((column) => <TableHead key={column.id} className="min-w-44"><span className="block">{column.label}</span><span className="font-normal text-muted-foreground">{column.mode}</span></TableHead>)}</TableRow></TableHeader>
            <TableBody>{grid.rows.map((row) => <TableRow key={row.id}><TableCell><span className="block text-sm text-foreground">{row.label}</span><span className="text-xs text-muted-foreground">{row.source_count} sources · {row.review_status}</span></TableCell>{grid.columns.map((column) => { const cell = cellByPosition.get(`${row.id}:${column.id}`); return <TableCell key={column.id}><button type="button" onClick={() => setSelectedCellId(cell?.id ?? null)} className="w-full text-left"><span className="block text-sm text-foreground">{cell ? valueLabel(cell.display_value ?? cell.value) : '—'}</span>{cell && <span className="mt-1 block text-xs text-muted-foreground">{cell.is_stale ? 'Stale · ' : ''}{cell.review_status}{cell.confidence !== null ? ` · ${Math.round(cell.confidence * 100)}%` : ''}{cell.is_locked ? ' · locked' : ''}</span>}</button></TableCell>; })}</TableRow>)}</TableBody>
          </Table>
        </div>
      )}

      {grid && (offset > 0 || offset + grid.rows.length < grid.total_rows) && <div className="flex justify-end gap-3 py-3"><button type="button" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))} className="ui-control-copy disabled:opacity-40">Previous</button><button type="button" disabled={offset + grid.rows.length >= grid.total_rows} onClick={() => setOffset(offset + PAGE_SIZE)} className="ui-control-copy disabled:opacity-40">Next</button></div>}

      {selectedCell && (
        <CellReviewPanel
          cell={selectedCell}
          canEdit={selectedReview?.capabilities.can_edit ?? false}
          canReview={selectedReview?.capabilities.can_review ?? false}
          canLock={selectedReview?.capabilities.can_lock ?? false}
          isBusy={isBusy}
          value={cellValue}
          reason={cellReason}
          comment={comment}
          documentById={documentById}
          onValueChange={setCellValue}
          onReasonChange={setCellReason}
          onCommentChange={setComment}
          onSave={() => void updateCell()}
          onAction={(action) => void actOnCell(action)}
          onComment={() => void addComment()}
          onClose={() => setSelectedCellId(null)}
        />
      )}
    </section>
  );
}

function CellReviewPanel({
  cell,
  canEdit,
  canReview,
  canLock,
  isBusy,
  value,
  reason,
  comment,
  documentById,
  onValueChange,
  onReasonChange,
  onCommentChange,
  onSave,
  onAction,
  onComment,
  onClose,
}: {
  cell: TabularCellContract;
  canEdit: boolean;
  canReview: boolean;
  canLock: boolean;
  isBusy: boolean;
  value: string;
  reason: string;
  comment: string;
  documentById: Map<string, DealDocument>;
  onValueChange: (value: string) => void;
  onReasonChange: (value: string) => void;
  onCommentChange: (value: string) => void;
  onSave: () => void;
  onAction: (action: 'review' | 'verify' | 'reject' | 'lock' | 'unlock') => void;
  onComment: () => void;
  onClose: () => void;
}) {
  return (
    <aside className="mt-6 border-y border-border py-5">
      <div className="flex items-start justify-between gap-4"><div><h3 className="text-sm text-foreground">Cell review</h3><p className="mt-1 text-xs text-muted-foreground">Revision {cell.revision_number} · {cell.execution_status} · {cell.review_status}</p></div><button type="button" onClick={onClose} className="ui-control-copy">Close</button></div>
      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          <label className="block space-y-1"><span className="text-xs text-muted-foreground">Value</span><input disabled={!canEdit || cell.is_locked} value={value} onChange={(event) => onValueChange(event.target.value)} className="h-9 w-full bg-muted px-3 text-sm outline-none disabled:opacity-60" /></label>
          <label className="block space-y-1"><span className="text-xs text-muted-foreground">Correction or review reason</span><input value={reason} onChange={(event) => onReasonChange(event.target.value)} className="h-9 w-full bg-muted px-3 text-sm outline-none" /></label>
          <div className="flex flex-wrap gap-2">
            {canEdit && !cell.is_locked && <button type="button" disabled={isBusy || !reason.trim()} onClick={onSave} className="ui-control-copy bg-foreground px-3 py-1.5 text-background disabled:opacity-40">Save correction</button>}
            {canReview && <><button type="button" disabled={isBusy} onClick={() => onAction('review')} className="ui-control-copy inline-flex items-center gap-1 px-2 py-1.5"><Check className="h-3.5 w-3.5" /> Review</button><button type="button" disabled={isBusy} onClick={() => onAction('verify')} className="ui-control-copy px-2 py-1.5">Verify</button><button type="button" disabled={isBusy} onClick={() => onAction('reject')} className="ui-control-copy px-2 py-1.5">Reject</button></>}
            {canLock && <button type="button" disabled={isBusy} onClick={() => onAction(cell.is_locked ? 'unlock' : 'lock')} className="ui-control-copy inline-flex items-center gap-1 px-2 py-1.5"><Lock className="h-3.5 w-3.5" /> {cell.is_locked ? 'Unlock' : 'Lock'}</button>}
          </div>
          <div className="flex gap-2"><input value={comment} onChange={(event) => onCommentChange(event.target.value)} placeholder="Add a professional review comment" className="h-8 flex-1 bg-muted px-3 text-xs outline-none" /><button type="button" disabled={!comment.trim() || isBusy} onClick={onComment} className="ui-control-copy px-2 disabled:opacity-40">Comment</button></div>
        </div>
        <div><p className="text-xs text-muted-foreground">Evidence</p><div className="mt-2 space-y-2">{cell.sources.length === 0 ? <p className="text-sm text-muted-foreground">No source has been attached to this result.</p> : cell.sources.map((source) => { const document = documentById.get(source.deal_document_id); return <div key={source.id} className="border-b border-border pb-2"><p className="text-sm text-foreground">{source.filename || document?.filename}</p><p className="mt-1 text-xs text-muted-foreground">{[source.page_number ? `p. ${source.page_number}` : null, source.sheet_name, source.cell_range].filter(Boolean).join(' · ') || 'Source document'} {source.quoted_text ? `· ${source.quoted_text}` : ''}</p>{document && <span className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground"><ExternalLink className="h-3 w-3" /> Linked in Deal sources</span>}</div>; })}</div></div>
      </div>
    </aside>
  );
}
