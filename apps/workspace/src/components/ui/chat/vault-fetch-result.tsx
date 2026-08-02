/**
 * VaultFetchResult — v4 Tranche 6 (April 2026)
 *
 * Rich renderer for the agent's `vault_fetch` tool output. Parses the JSON
 * payload the backend places on `tool_result.output` and dispatches on the
 * `mode` discriminator:
 *
 *   - tabular       → HTML table with headers + first-rows + truncation notice
 *   - folder_fanout → file list with previews + routing_redirected callout
 *   - query_scoped  → chunk cards sorted by score with per-card show-more
 *   - single_file   → null (caller falls through to plain-text render)
 *
 * Returns null on parse failure or unknown mode, so the default rendering
 * still works for unexpected shapes.
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileText,
  Folder,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getApiBaseUrl } from '@/lib/api';
import type {
  VaultFetchTabular,
  VaultFetchFolderFanout,
  VaultFetchQueryScoped,
  VaultFetchChunk,
} from '@/lib/api/types';
import { parseVaultFetchOutput } from './vault-tool-parse';

interface VaultFetchResultProps {
  output: string;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

/** Resolve a relative backend URL to an absolute one for <a href>. */
function resolveUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const base = getApiBaseUrl();
  const trimmed = url.startsWith('/v1/') ? url.slice(3) : url;
  return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

// =============================================================================
// TABULAR
// =============================================================================

function TabularRenderer({ data }: { data: VaultFetchTabular }) {
  const showTruncation = data.truncated_rows > 0;
  const hasOtherSheets = data.other_sheets.length > 0;

  return (
    <div className="space-y-2">
      {data.sheet && (
        <div className="flex items-center gap-2 text-[10px] font-normal tracking-[-0.025em] text-muted-foreground/70">
          <span className="uppercase">Sheet</span>
          <span className="text-foreground/80">{data.sheet}</span>
          {hasOtherSheets && (
            <span
              className="text-muted-foreground/60"
              title={`Other sheets: ${data.other_sheets.join(', ')}`}
            >
              · +{data.other_sheets.length} more sheet{data.other_sheets.length === 1 ? '' : 's'}
            </span>
          )}
        </div>
      )}
      <div className="overflow-x-auto border border-border rounded">
        <table className="w-full text-[11px] font-normal tracking-[-0.025em]">
          <thead className="bg-muted/50 sticky top-0">
            <tr>
              {data.headers.map((h, i) => (
                <th
                  key={i}
                  className="px-2 py-1.5 text-left text-muted-foreground/80 border-b border-border whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, rIdx) => (
              <tr key={rIdx} className="odd:bg-muted/20">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className="px-2 py-1 text-foreground/90 whitespace-nowrap max-w-[240px] truncate"
                    title={cell}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-[11px] font-normal tracking-[-0.025em] text-muted-foreground">
        <span>
          {showTruncation
            ? `Showing ${data.rows.length.toLocaleString()} of ${data.row_count.toLocaleString()} rows`
            : `${data.rows.length.toLocaleString()} row${data.rows.length === 1 ? '' : 's'}`}
        </span>
        {data.download_url && (
          <a
            href={resolveUrl(data.download_url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-foreground/70 hover:text-foreground transition-colors"
          >
            <Download className="w-3 h-3" />
            Download full data
          </a>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// FOLDER FANOUT
// =============================================================================

function FolderFanoutRenderer({ data }: { data: VaultFetchFolderFanout }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-[11px] font-normal tracking-[-0.025em] text-muted-foreground">
        <Folder className="w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0" />
        <span className="truncate text-foreground/80">{data.folder_path}</span>
        <span className="text-muted-foreground/60">
          · {data.file_count} file{data.file_count === 1 ? '' : 's'}
        </span>
      </div>

      {data.routing_redirected && (
        <div className="flex items-start gap-2 px-2.5 py-2 border border-red-500/30 bg-red-500/5 rounded">
          <ShieldAlert className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] font-normal tracking-[-0.025em] text-red-600 dark:text-red-400 leading-relaxed">
            Routed to <span className="font-medium">{data.suggested_next_action?.tool ?? 'a bulk tool'}</span>
            {' '}— this folder is too large to fetch file-by-file. The agent will retry with a
            more efficient approach on the next turn.
          </p>
        </div>
      )}

      {!data.routing_redirected && data.truncated_files > 0 && (
        <div className="flex items-start gap-2 px-2.5 py-2 border border-amber-500/30 bg-amber-500/5 rounded">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] font-normal tracking-[-0.025em] text-amber-700 dark:text-amber-400 leading-relaxed">
            {data.truncated_files} more file{data.truncated_files === 1 ? '' : 's'} in this folder —
            ask the agent to &quot;analyse folder&quot; for full coverage.
          </p>
        </div>
      )}

      <div className="divide-y divide-border/40 border border-border/40 rounded">
        {data.files.map((f) => (
          <div key={f.file_id} className="flex items-start gap-2 px-2.5 py-1.5">
            <FileText className="w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-normal tracking-[-0.025em] text-foreground truncate">
                  {f.filename}
                </span>
                <span className="text-[10px] font-normal tracking-[-0.025em] text-muted-foreground/60 uppercase">
                  {f.document_type}
                </span>
                <span className="text-[10px] font-normal tracking-[-0.025em] text-muted-foreground/60">
                  {formatBytes(f.size_bytes)}
                </span>
                {!f.is_indexed && (
                  <span className="text-[10px] font-normal tracking-[-0.025em] text-amber-600 dark:text-amber-400">
                    (not indexed)
                  </span>
                )}
              </div>
              {f.content_preview && (
                <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground italic leading-relaxed mt-0.5 line-clamp-2">
                  {f.content_preview}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// =============================================================================
// QUERY SCOPED
// =============================================================================

function ChunkCard({ chunk }: { chunk: VaultFetchChunk }) {
  const [expanded, setExpanded] = useState(false);
  const scorePct = Math.max(0, Math.min(100, Math.round(chunk.score * 100)));

  return (
    <div className="border border-border/40 rounded px-2.5 py-2 space-y-1">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-300 ease-out',
              scorePct >= 70 ? 'bg-emerald-500/60' : scorePct >= 40 ? 'bg-foreground/50' : 'bg-muted-foreground/40',
            )}
            style={{ width: `${scorePct}%` }}
          />
        </div>
        <span className="text-[10px] font-mono tracking-[-0.025em] text-muted-foreground tabular-nums">
          {chunk.score.toFixed(2)}
        </span>
        {chunk.chunk_type !== 'standard' && (
          <span
            className="text-[10px] font-normal tracking-[-0.025em] text-muted-foreground px-1.5 py-0.5 border border-border bg-muted rounded"
            title={`${chunk.chunk_type} chunk`}
          >
            {chunk.chunk_type}
          </span>
        )}
      </div>
      <p
        className={cn(
          'text-[11px] font-normal tracking-[-0.025em] text-foreground/90 leading-relaxed whitespace-pre-wrap break-words',
          !expanded && 'line-clamp-6',
        )}
      >
        {chunk.text}
      </p>
      {chunk.text.length > 360 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-[10px] font-normal tracking-[-0.025em] text-muted-foreground/70 hover:text-foreground transition-colors"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </div>
  );
}

function QueryScopedRenderer({ data }: { data: VaultFetchQueryScoped }) {
  return (
    <div className="space-y-2">
      <div className="text-[10px] font-normal tracking-[-0.025em] text-muted-foreground/70 uppercase">
        {data.chunks.length} chunk{data.chunks.length === 1 ? '' : 's'}
        {data.query ? (
          <>
            {' '}for <span className="text-foreground/80 normal-case">&quot;{data.query}&quot;</span>
          </>
        ) : null}
      </div>
      <div className="space-y-1.5">
        {data.chunks.map((chunk) => (
          <ChunkCard key={chunk.chunk_id} chunk={chunk} />
        ))}
      </div>
      {data.download_url && (
        <div className="flex items-center justify-end text-[11px] font-normal tracking-[-0.025em]">
          <a
            href={resolveUrl(data.download_url)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Download className="w-3 h-3" />
            Download full file
          </a>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// ROOT
// =============================================================================

export const VaultFetchResult: React.FC<VaultFetchResultProps> = ({ output }) => {
  const parsed = parseVaultFetchOutput(output);
  if (!parsed) return null;

  switch (parsed.mode) {
    case 'tabular':
      return <TabularRenderer data={parsed} />;
    case 'folder_fanout':
      return <FolderFanoutRenderer data={parsed} />;
    case 'query_scoped':
      return <QueryScopedRenderer data={parsed} />;
    case 'single_file':
    default:
      // Fall through to the caller's plain-text rendering.
      return null;
  }
};

VaultFetchResult.displayName = 'VaultFetchResult';

export default VaultFetchResult;
