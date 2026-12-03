'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { NativeResult } from '@/lib/native/protocol';
import { tabularApi, type TabularCell } from '@/lib/api/tabular';
import { artifactsApi } from '@/lib/api/artifacts';
import { ApiError } from '@/lib/api/errors';
import { experienceKeys } from '@/lib/experience/query-keys';
import { useTabularLive } from '@/hooks/useTabularLive';
import { DocumentRenderer } from '@/components/workspace/DocumentRenderer';
import { CitedSourcePreview } from '@/components/workspace/CitedSourcePreview';
import { tabularSourceLocation } from '@/lib/source-location';

export function NativeResultInspector({ result, workspaceId, onClose }: { result: NativeResult; workspaceId: string; onClose: () => void }) {
  return <section aria-label="Result inspection" className="my-4 min-w-0 rounded-xl bg-muted p-3"><div className="mb-3 flex justify-between gap-3"><h2 className="font-medium">{result.kind === 'tabular' ? 'Table' : 'Document'}</h2><button type="button" onClick={onClose}>Close</button></div>{result.kind === 'tabular' ? <NativeTable key={result.id} id={result.id} workspaceId={workspaceId} /> : <NativeDocument key={result.id} id={result.id} />}</section>;
}

function NativeDocument({ id }: { id: string }) {
  const [value, setValue] = useState<{ blob: Blob; title: string; mime: string } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let disposed = false;
    void Promise.all([artifactsApi.get(id), artifactsApi.getViewBlob(id)]).then(([metadata, blob]) => {
      if (!disposed) setValue({ blob, title: metadata.title, mime: blob.type });
    }).catch(cause => { if (!disposed) { setValue(null); setError(cause instanceof Error ? cause.message : 'This document is unavailable.'); } });
    return () => { disposed = true; };
  }, [id]);
  if (error) return <p role="alert">{error}</p>;
  return value ? <DocumentRenderer blob={value.blob} title={value.title} mimeType={value.mime} /> : <p role="status">Opening document…</p>;
}

function NativeTable({ id, workspaceId }: { id: string; workspaceId: string }) {
  const [offset, setOffset] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [source, setSource] = useState<TabularCell['sources'][number] | null>(null);
  const live = useTabularLive(workspaceId, id, Boolean(workspaceId));
  const query = useQuery({ queryKey: [...experienceKeys.tabular.table(workspaceId, id), 'native-grid', offset], queryFn: ({ signal }) => tabularApi.grid(id, { offset, limit: 100 }, signal), enabled: Boolean(workspaceId), retry: false });
  const denied = query.error instanceof ApiError && [401, 403, 404, 410].includes(query.error.status || 0);
  // A revoked subscription suppresses cached content as well as future reads.
  if (denied || (live.error && !live.error.recoverable)) return <p role="alert">Access to this table is no longer available. Its contents have been hidden.</p>;
  if (!query.data) return <p role={query.error ? 'alert' : 'status'}>{query.error ? 'The table could not be retrieved.' : 'Opening table…'}</p>;
  const grid = query.data;
  const selected = grid.cells.find(cell => cell.id === selectedId);
  return <>
    <p className="mb-3 text-xs text-muted-foreground">{grid.tabular.title} · {grid.total_rows} rows</p>
    {live.error && <p role="status" className="mb-3 text-xs">Connection interrupted. Showing the last retrieved table. <button className="underline" onClick={live.retry}>Reconnect</button></p>}
    <div className="max-h-[55dvh] overflow-auto"><table className="w-full border-collapse text-left text-xs" aria-label={grid.tabular.title}><thead className="sticky top-0 bg-muted"><tr><th className="p-2 font-medium">Subject</th>{grid.columns.map(column => <th key={column.id} className="p-2 font-medium">{column.label}</th>)}</tr></thead><tbody>{grid.rows.map(row => <tr key={row.id} className="border-t border-border/50"><th className="p-2 font-normal">{row.label}</th>{grid.columns.map(column => {
      const cell = grid.cells.find(item => item.row_id === row.id && item.column_id === column.id);
      const state = cell?.is_stale ? 'Out of date' : cell?.execution_status === 'failed' ? 'Unavailable' : cell?.execution_status !== 'completed' ? 'Not established' : null;
      return <td key={column.id} className="p-0"><button className="min-w-24 p-2 text-left aria-pressed:bg-background" aria-pressed={cell?.id === selectedId} onClick={() => { setSelectedId(cell?.id || null); setSource(null); }}>{state ? <span className="block text-muted-foreground">{state}</span> : null}{cell?.display_value || (cell?.value == null ? '—' : String(cell.value))}</button></td>;
    })}</tr>)}</tbody></table></div>
    <div className="mt-3 flex justify-between gap-3"><button disabled={!offset} onClick={() => { setOffset(Math.max(0, offset - 100)); setSelectedId(null); setSource(null); }}>Previous</button><span className="text-xs text-muted-foreground">{grid.total_rows ? offset + 1 : 0}–{Math.min(offset + 100, grid.total_rows)} of {grid.total_rows}</span><button disabled={offset + 100 >= grid.total_rows} onClick={() => { setOffset(offset + 100); setSelectedId(null); setSource(null); }}>Next</button></div>
    {selected && <div className="mt-4 border-t border-border/50 pt-3"><p className="font-medium">Selected cell</p><p className="my-2 whitespace-pre-wrap">{selected.display_value || String(selected.value ?? 'Not established')}</p>{selected.sources.map(item => <button key={item.id || item.source_id} className="block py-1 text-left text-xs underline" disabled={!item.vault_file_id} onClick={() => setSource(item)}>{item.filename || item.label}{item.page_number ? ` · Page ${item.page_number}` : ''}{!item.vault_file_id ? ' · File not available' : ''}</button>)}{!selected.sources.length && <p className="text-xs text-muted-foreground">No file source is recorded for this cell.</p>}</div>}
    {source?.vault_file_id && <CitedSourcePreview fileId={source.vault_file_id} title={source.filename || source.label} location={tabularSourceLocation(source)} />}
  </>;
}
