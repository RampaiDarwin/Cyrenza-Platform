/**
 * ToolCallCard — single-line working-log bullet.
 *
 * Per the 2026-05 working-log brief, every tool call is a single bullet:
 *
 *   • Reading folder Aurora Specialty Insurance Portfolio (P&C)
 *   • Searching the web for "closing conditions"
 *   • Listed 4 file(s) in "Aurora Specialty Insurance Portfolio (P&C)" (failed)
 *
 * The bullet text comes off the wire as `display_label` on
 * `tool_executing` / `tool_result`. There is no secondary result line, no
 * INPUT/OUTPUT JSON, and no latency badge under 5 s. Errors show a `(failed)`
 * suffix; running tools show an inline spinner. Power users can drill into
 * the raw input/output via a "Show details" disclosure (collapsed by default).
 */

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight, Loader2, Check, XCircle } from 'lucide-react';
import type { ToolCallState } from '@/stores/chat/types';
import { chatApi } from '@/lib/api/chat';
import { notify } from '@/lib/notify';
import { VaultSearchResults } from '@/components/ui/chat/vault-search-results';
import { VaultFetchResult } from '@/components/ui/chat/vault-fetch-result';
import {
  parseVaultSearchOutput,
  canRenderVaultFetchOutput,
} from '@/components/ui/chat/vault-tool-parse';

export interface ToolCallCardProps {
  tool: Pick<
    ToolCallState,
    | 'tool_id'
    | 'tool_name'
    | 'status'
    | 'display_label'
    | 'description'
    | 'duration_ms'
    | 'error'
    | 'progress'
    | 'stagedProgress'
    | 'input'
    | 'output'
    | 'full_size_bytes'
  >;
  /** Required for the "Show details" fetch of un-truncated tool output. */
  conversationId?: string;
  messageId?: string;
  className?: string;
}

// Latency is hidden under 5 s. Anything longer earns a subtle suffix so
// the user knows why a step took noticeable wall-clock time.
const SLOW_TOOL_THRESHOLD_MS = 5000;

function formatDurationSuffix(ms: number): string {
  if (ms < SLOW_TOOL_THRESHOLD_MS) return '';
  if (ms < 60_000) return `· took ${(ms / 1000).toFixed(0)}s`;
  return `· took ${(ms / 60_000).toFixed(1)}m`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export const ToolCallCard: React.FC<ToolCallCardProps> = React.memo(
  ({ tool, conversationId, messageId, className }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Un-truncated payload state. SSE caps the inline `output` at 4 KB; the
    // un-truncated payload (up to 256 KB) lives behind /tool-results/{id}.
    // `{legacy: true}` sentinel = pre-April-9 message, full output not
    // persisted, 410 response — still useful to surface so a user knows
    // why "Show details" is unavailable.
    const [fullOutput, setFullOutput] = useState<string | { legacy: true } | null>(null);
    const [isFetchingFull, setIsFetchingFull] = useState(false);
    const [fullTruncated, setFullTruncated] = useState(false);

    const canFetchFull =
      !!conversationId &&
      !!messageId &&
      !!tool.tool_id &&
      typeof tool.full_size_bytes === 'number' &&
      tool.full_size_bytes > (tool.output?.length ?? 0);

    const handleFetchFull = async () => {
      if (!canFetchFull || isFetchingFull || fullOutput) return;
      setIsFetchingFull(true);
      try {
        const res = await chatApi.getToolResult(conversationId!, messageId!, tool.tool_id);
        if (res.unavailable) setFullOutput({ legacy: true });
        else {
          setFullOutput(res.output);
          setFullTruncated(res.truncated);
        }
      } catch (err) {
        notify.error(err instanceof Error ? err.message : 'Could not load full tool output');
      } finally {
        setIsFetchingFull(false);
      }
    };

    // ---- Bullet text ------------------------------------------------------
    // display_label > description fallback > humanised tool_name. Always set.
    const humanToolName = (tool.tool_name ?? 'Tool')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const label =
      tool.display_label ||
      (typeof tool.description === 'string' && tool.description.length > 0
        ? tool.description
        : null) ||
      humanToolName;

    // Latency suffix — only for noticeably slow tools (≥ 5 s).
    const durationSuffix =
      tool.duration_ms != null && tool.duration_ms >= SLOW_TOOL_THRESHOLD_MS
        ? formatDurationSuffix(tool.duration_ms)
        : '';

    const isFailed = tool.status === 'failed';

    // ---- Disclosure ("Show details") ------------------------------------

    // 2026-05-11 — input JSON disclosure removed for professional
    // users. The bullet text (display_label) already conveys the
    // intent in human language ("Reading folder Q4 Diligence Pack for
    // 'closing conditions'"). Senior practitioners do not need to see
    // raw file_id UUIDs, max_rows, top_k, min_score — those are
    // backend plumbing that polluted the disclosure. Output stays
    // because there ARE cases where a senior practitioner wants to
    // see what came back from a tool (vault hits, fact returns) —
    // but only via the rich renderers (VaultSearchResults,
    // VaultFetchResult), never as raw JSON.
    const hasOutput = !!tool.output;
    const hasDetail = hasOutput;

    // For tools whose output has a known rich renderer, wire it inside
    // the disclosure region rather than dumping JSON.
    const effectiveOutput = typeof fullOutput === 'string' ? fullOutput : tool.output;
    const isVaultSearch =
      tool.status === 'completed' &&
      tool.tool_name === 'vault_search' &&
      !!effectiveOutput &&
      parseVaultSearchOutput(effectiveOutput) !== null;
    const isVaultFetch =
      tool.status === 'completed' &&
      tool.tool_name === 'vault_fetch' &&
      !!effectiveOutput &&
      canRenderVaultFetchOutput(effectiveOutput);

    return (
      <div
        className={cn(
          'animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]',
          className,
        )}
      >
        {/* Single-line bullet. The whole row is the disclosure trigger
            when raw input/output is available, otherwise a plain bullet. */}
        <button
          type="button"
          onClick={() => hasDetail && setIsOpen((v) => !v)}
          className={cn(
            'flex items-center gap-2 w-full text-left py-1 -my-px transition-colors',
            hasDetail
              ? 'cursor-pointer hover:bg-muted/40 active:bg-muted/60'
              : 'cursor-default',
          )}
        >
          {/* Status icon — pending / running / completed / failed. */}
          <span className="w-3.5 h-3.5 flex items-center justify-center flex-shrink-0">
            {tool.status === 'pending' && (
              <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
            )}
            {tool.status === 'running' && (
              <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin" />
            )}
            {tool.status === 'completed' && (
              <Check className="w-3.5 h-3.5 text-emerald-500/60" />
            )}
            {tool.status === 'failed' && (
              <XCircle className="w-3.5 h-3.5 text-red-500/70" />
            )}
          </span>

          {/* Single-line bullet text */}
          <span
            className={cn(
              'flex-1 min-w-0 text-sm font-normal tracking-[-0.025em] truncate',
              isFailed ? 'text-muted-foreground line-through decoration-muted-foreground/40' : 'text-foreground',
            )}
          >
            {label}
            {isFailed && <span className="ml-1 no-underline">(failed)</span>}
            {durationSuffix && (
              <span className="ml-1 text-muted-foreground/60 no-underline">{durationSuffix}</span>
            )}
          </span>

          {/* Disclosure chevron — only when raw payload exists. */}
          {hasDetail && (
            <ChevronRight
              className={cn(
                'w-3.5 h-3.5 text-muted-foreground/40 flex-shrink-0 transition-transform duration-200',
                isOpen && 'rotate-90',
              )}
            />
          )}
        </button>

        {/* Long-running progress bar — only when there's a percent. */}
        {tool.status === 'running' &&
          tool.progress &&
          tool.progress.phase === 'extracting' && (
            <div className="ml-5 mt-1 h-1 bg-muted/60 overflow-hidden rounded-full">
              <div
                className="h-full bg-foreground/30 transition-[width] duration-500 ease-out"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      (tool.progress.completed / Math.max(tool.progress.total, 1)) * 100,
                    ),
                  )}%`,
                }}
              />
            </div>
          )}
        {tool.status === 'running' &&
          !tool.progress &&
          tool.stagedProgress &&
          typeof tool.stagedProgress.percent === 'number' && (
            <div className="ml-5 mt-1 h-1 bg-muted/60 overflow-hidden rounded-full">
              <div
                className="h-full bg-foreground/30 transition-[width] duration-500 ease-out"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, tool.stagedProgress.percent),
                  )}%`,
                }}
              />
            </div>
          )}

        {/* Disclosure — collapsed by default. Power-users only: raw input
            JSON, raw or richly-rendered output, and the un-truncated fetch
            for outputs > 4 KB. */}
        <div
          style={{
            maxHeight: isOpen ? '600px' : '0px',
            overflow: 'hidden',
            transition: 'max-height 200ms ease-out, opacity 200ms ease-out',
            opacity: isOpen ? 1 : 0,
          }}
        >
          <div className="ml-5 mt-2 mb-1 pl-3 border-l border-border/40 space-y-2">
            {/* 2026-05-11 — raw Input JSON disclosure removed. Senior
                practitioners do not benefit from seeing file_id UUIDs,
                max_rows, top_k, min_score. The bullet text already
                describes the intent in human language. */}

            {/* Rich vault renderers when available — they're nicer than
                a JSON pre block and live in the disclosure region only. */}
            {isVaultSearch && effectiveOutput && (
              <VaultSearchResults output={effectiveOutput} />
            )}
            {isVaultFetch && effectiveOutput && <VaultFetchResult output={effectiveOutput} />}

            {hasOutput && !isVaultSearch && !isVaultFetch && (
              <details className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                <summary className="cursor-pointer select-none hover:text-foreground transition-colors flex items-center gap-2">
                  <span>Output</span>
                  {canFetchFull && fullOutput === null && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        void handleFetchFull();
                      }}
                      disabled={isFetchingFull}
                      className="text-[10px] font-normal tracking-[-0.025em] px-1.5 py-0.5 bg-muted/60 hover:bg-muted rounded inline-flex items-center gap-1 disabled:opacity-60"
                      title="Fetch the full tool output"
                    >
                      {isFetchingFull && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                      Show full · {formatBytes(tool.full_size_bytes!)}
                    </button>
                  )}
                  {fullOutput && typeof fullOutput === 'object' && 'legacy' in fullOutput && (
                    <span
                      className="text-[10px] text-muted-foreground/60 px-1.5 py-0.5 bg-muted/60 rounded"
                      title="This tool result predates full-output persistence"
                    >
                      Full output unavailable
                    </span>
                  )}
                  {typeof fullOutput === 'string' && fullTruncated && (
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 rounded">
                      Capped at 256KB
                    </span>
                  )}
                </summary>
                <pre className="mt-1 font-mono whitespace-pre-wrap break-all bg-muted/40 px-2 py-1.5 max-h-[160px] overflow-y-auto">
                  {typeof fullOutput === 'string' ? fullOutput : tool.output}
                </pre>
              </details>
            )}
          </div>
        </div>
      </div>
    );
  },
);

ToolCallCard.displayName = 'ToolCallCard';

export default ToolCallCard;
