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

function workingActivityLabel(toolName?: string) {
  const value = toolName?.toLowerCase() ?? '';
  if (value.includes('vault_search')) return 'Searching supporting evidence';
  if (value.includes('vault_fetch')) return 'Reading supporting evidence';
  if (value.includes('web') || value.includes('search')) return 'Checking external sources';
  if (value.includes('extract')) return 'Extracting evidence';
  if (value.includes('underwrit')) return 'Preparing underwriting';
  if (value.includes('artifact') || value.includes('document')) return 'Preparing deliverable';
  return 'Working';
}

export const ToolCallCard: React.FC<ToolCallCardProps> = React.memo(
  ({ tool, className }) => {
    const [isOpen, setIsOpen] = useState(false);

    // Un-truncated payload state. SSE caps the inline `output` at 4 KB; the
    // un-truncated payload (up to 256 KB) lives behind /tool-results/{id}.
    // `{legacy: true}` sentinel = pre-April-9 message, full output not
    // persisted, 410 response — still useful to surface so a user knows
    // why "Show details" is unavailable.
    const label = workingActivityLabel(tool.tool_name);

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
    // For tools whose output has a known rich renderer, wire it inside
    // the disclosure region rather than dumping JSON.
    const effectiveOutput = tool.output;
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
    const hasDetail = isVaultSearch || isVaultFetch;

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
            'ui-control-copy flex items-center gap-2 w-full text-left py-1 -my-px transition-colors',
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
              'flex-1 min-w-0    truncate',
              isFailed ? 'text-muted-foreground line-through decoration-muted-foreground/40' : 'text-foreground',
            )}
          >
            {label}
            {isFailed && <span className="ml-1 no-underline">(failed)</span>}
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

          </div>
        </div>
      </div>
    );
  },
);

ToolCallCard.displayName = 'ToolCallCard';

export default ToolCallCard;
