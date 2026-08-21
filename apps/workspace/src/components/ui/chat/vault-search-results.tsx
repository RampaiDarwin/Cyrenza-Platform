/**
 * VaultSearchResults — v4 Tranche 6 (April 2026)
 *
 * Rich renderer for the agent's `vault_search` tool output. Parses the JSON
 * payload the backend places on `tool_result.output` and renders a compact
 * result list with snippets, match-type chips, and indexing state.
 *
 * Returns null on parse failure — the caller (`ToolCallCard`) falls through
 * to the existing plain-text `<pre>{output}</pre>` rendering in that case.
 */

import React from 'react';
import { FileText, Hash, Search as SearchIcon, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type {
  VaultSearchResultRow,
  VaultSearchMatchType,
} from '@/lib/api/types';
import { parseVaultSearchOutput } from './vault-tool-parse';

interface VaultSearchResultsProps {
  /** Raw JSON string from `tool_result.output`. */
  output: string;
}

/** Chip styling per match type. Mirrors the IndexingStatusChip look. */
function MatchTypeChip({ type }: { type: VaultSearchMatchType }) {
  const base =
    'inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded border flex-shrink-0';
  switch (type) {
    case 'hybrid':
      return (
        <span
          className={cn(
            base,
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-400',
          )}
          title="Both filename and content matched"
        >
          <Check className="w-3 h-3" />
          exact match
        </span>
      );
    case 'semantic':
      return (
        <span
          className={cn(
            base,
            'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/40 dark:bg-blue-950/20 dark:text-blue-400',
          )}
          title="Matched by semantic content search"
        >
          <SearchIcon className="w-3 h-3" />
          content match
        </span>
      );
    case 'filename':
    default:
      return (
        <span
          className={cn(base, 'border-border bg-muted text-muted-foreground')}
          title="Matched by filename"
        >
          <Hash className="w-3 h-3" />
          filename match
        </span>
      );
  }
}

function Row({ result }: { result: VaultSearchResultRow }) {
  return (
    <div className="flex flex-col gap-0.5 py-1">
      <div className="flex items-start gap-2">
        <FileText className="w-3.5 h-3.5 text-muted-foreground/70 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-normal tracking-[-0.025em] text-foreground truncate">
              {result.filename}
            </span>
            {!result.is_indexed && (
              <span
                className="text-[10px] font-normal tracking-[-0.025em] text-amber-600 dark:text-amber-400"
                title="File is not indexed — snippet unavailable"
              >
                (not indexed)
              </span>
            )}
            <MatchTypeChip type={result.match_type} />
          </div>
          {result.folder_path && (
            <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/60 truncate mt-0.5">
              {result.folder_path}
            </p>
          )}
          {result.snippet && (
            <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground italic leading-relaxed mt-1 line-clamp-2">
              {result.snippet}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export const VaultSearchResults: React.FC<VaultSearchResultsProps> = ({ output }) => {
  const parsed = parseVaultSearchOutput(output);
  if (!parsed) return null;

  const { results, total, query } = parsed;

  if (results.length === 0) {
    return (
      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground italic">
        No vault results for <span className="text-foreground/80">&ldquo;{query}&rdquo;</span>.
      </p>
    );
  }

  const headerText = total > results.length
    ? `Showing ${results.length} of ${total} results${query ? ` for "${query}"` : ''}`
    : `${results.length} result${results.length === 1 ? '' : 's'}${query ? ` for "${query}"` : ''}`;

  return (
    <div className="space-y-0.5">
      <p className="text-[10px] font-normal tracking-[-0.025em] text-muted-foreground/60 uppercase mb-1">
        {headerText}
      </p>
      <div className="divide-y divide-border/40">
        {results.map((r) => (
          <Row key={r.file_id} result={r} />
        ))}
      </div>
    </div>
  );
};

VaultSearchResults.displayName = 'VaultSearchResults';

export default VaultSearchResults;
