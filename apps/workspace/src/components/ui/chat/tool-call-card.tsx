import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight, Loader2, Check, XCircle } from 'lucide-react';
import type { ToolCallState } from '@/stores/chat/types';
import { chatApi } from '@/lib/api/chat';
import { notify } from '@/lib/notify';
import { VaultSearchResults } from '@/components/ui/chat/vault-search-results';
import { VaultFetchResult } from '@/components/ui/chat/vault-fetch-result';
import { parseVaultSearchOutput, canRenderVaultFetchOutput } from '@/components/ui/chat/vault-tool-parse';

export interface ToolCallCardProps {
  tool: Pick<ToolCallState, 'tool_id' | 'tool_name' | 'status' | 'description' | 'reasoning' | 'duration_ms' | 'result_preview' | 'error' | 'sources' | 'expression' | 'result' | 'progress' | 'stagedProgress' | 'input' | 'output' | 'full_size_bytes'>;
  /** Required for the "Show full" disclosure to fetch the un-truncated payload via /v1/conversations/{conv}/messages/{msg}/tool-results/{tool_use_id}. */
  conversationId?: string;
  messageId?: string;
  className?: string;
}

// Human-readable byte size formatter for tool output disclosure
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export const ToolCallCard: React.FC<ToolCallCardProps> = React.memo(({ tool, conversationId, messageId, className }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Un-truncated tool output state (v4 April 2026).
  // Starts null; on "Show full" click we fetch and cache here.
  // Special sentinel { legacy: true } means the message predates the backend
  // persistence column so the full payload is permanently unavailable (410).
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
      if (res.unavailable) {
        setFullOutput({ legacy: true });
      } else {
        setFullOutput(res.output);
        setFullTruncated(res.truncated);
      }
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Could not load full tool output');
    } finally {
      setIsFetchingFull(false);
    }
  };

  const isComplete = tool.status === 'completed' || tool.status === 'failed';
  const hasDetail = !!tool.result_preview || !!tool.error || !!tool.reasoning || !!tool.expression || !!tool.input || !!tool.output;

  // v4 Tranche 6 (April 2026) — attempt rich rendering for vault tool results.
  // We probe the output for parseability first so we can fall back to the
  // plain <pre> block when the payload is truncated JSON, legacy shape, or
  // `single_file` mode (which the plain renderer already handles well).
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

  // Display label
  const humanToolName = (tool.tool_name ?? 'Tool')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
  const rawDesc = tool.description;
  const displayLabel = (typeof rawDesc === 'string' && rawDesc.length > 0 ? rawDesc : null) || humanToolName;

  // Duration display
  const durationDisplay = tool.duration_ms != null
    ? tool.duration_ms < 1000 ? `${tool.duration_ms}ms` : `${(tool.duration_ms / 1000).toFixed(1)}s`
    : null;

  return (
    <div className={cn('animate-[fadeSlideIn_150ms_ease-out]', className)}>
      {/* Header — clickable to expand, same pattern as reasoning disclosure */}
      <button
        type="button"
        onClick={() => hasDetail && setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-2 w-full text-left px-2.5 py-1.5 -mx-2.5 transition-colors duration-150',
          hasDetail && !isOpen && 'hover:bg-muted/60 active:bg-muted cursor-pointer',
          hasDetail && isOpen && 'cursor-pointer',
          !hasDetail && 'cursor-default',
        )}
      >
        {/* Status icon */}
        {tool.status === 'pending' && (
          <div className="w-3.5 h-3.5 flex items-center justify-center flex-shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 animate-pulse" />
          </div>
        )}
        {tool.status === 'running' && (
          <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin flex-shrink-0" />
        )}
        {tool.status === 'completed' && (
          <Check className="w-3.5 h-3.5 text-emerald-500/50 flex-shrink-0" />
        )}
        {tool.status === 'failed' && (
          <XCircle className="w-3.5 h-3.5 text-red-500/50 flex-shrink-0" />
        )}

        {/* Label */}
        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground flex-1 truncate">
          {displayLabel}
        </span>

        {/* Duration */}
        {durationDisplay && (
          <span className="text-xs tracking-[-0.07em] text-muted-foreground/40 flex-shrink-0">
            {durationDisplay}
          </span>
        )}

        {/* Chevron — matches reasoning disclosure */}
        {hasDetail && (
          <ChevronRight
            className={cn(
              'w-3.5 h-3.5 text-muted-foreground/40 flex-shrink-0 transition-transform duration-200',
              isOpen && 'rotate-90'
            )}
          />
        )}
      </button>

      {/* Batch processing progress bar */}
      {tool.progress && tool.status === 'running' && (
        <div className="pl-6 pr-2.5 -mx-2.5 pb-1.5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
              {tool.progress.phase === 'planning' && 'Analyzing document types...'}
              {tool.progress.phase === 'extracting' && `Processing ${tool.progress.total} documents`}
              {tool.progress.phase === 'verifying' && 'Verifying extracted data...'}
              {tool.progress.phase === 'synthesizing' && 'Generating analysis and report...'}
            </span>
            {tool.progress.phase === 'extracting' && (
              <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground tabular-nums">
                {tool.progress.completed}/{tool.progress.total} ({Math.round((tool.progress.completed / tool.progress.total) * 100)}%)
              </span>
            )}
          </div>
          {tool.progress.phase === 'extracting' && (
            <>
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-foreground/30 rounded-full transition-[width] duration-500 ease-out"
                  style={{ width: `${(tool.progress.completed / tool.progress.total) * 100}%` }}
                />
              </div>
              {tool.progress.current_file && (
                <span className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground/40 truncate block">
                  {tool.progress.current_file}
                </span>
              )}
            </>
          )}
        </div>
      )}

      {/* v4 late-April 2026 (Tranche 12) — generic staged progress for long-running
          tools whose phase vocabulary differs from batch_process (e.g.
          vault_analyze_folder, rag_query multi-step rerank). Only shown when
          `progress` is absent so the two UIs don't stack. */}
      {!tool.progress && tool.stagedProgress && tool.status === 'running' && (
        <div className="pl-6 pr-2.5 -mx-2.5 pb-1.5 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground capitalize truncate">
              {tool.stagedProgress.phase.replace(/_/g, ' ')}
            </span>
            {typeof tool.stagedProgress.percent === 'number' && (
              <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground tabular-nums flex-shrink-0">
                {Math.round(tool.stagedProgress.percent)}%
              </span>
            )}
          </div>
          {typeof tool.stagedProgress.percent === 'number' && (
            <div className="h-1 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-foreground/30 rounded-full transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(0, Math.min(100, tool.stagedProgress.percent))}%` }}
              />
            </div>
          )}
          {tool.stagedProgress.message && (
            <span className="text-[11px] font-normal tracking-[-0.07em] text-muted-foreground/40 truncate block">
              {tool.stagedProgress.message}
            </span>
          )}
        </div>
      )}

      {/* Expandable content — same animation style as reasoning disclosure */}
      <div
        style={{
          maxHeight: isOpen ? '800px' : '0px',
          overflow: 'hidden',
          transition: 'max-height 200ms ease-out, opacity 200ms ease-out',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="pt-1 pb-1 pl-3 ml-3 border-l border-border/40 space-y-1.5">
          {/* Result preview */}
          {tool.result_preview && (
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed">
              {tool.result_preview}
            </p>
          )}

          {/* Error */}
          {tool.error && (
            <p className="text-xs font-normal tracking-[-0.07em] text-red-500/70 leading-relaxed">
              {tool.error}
            </p>
          )}

          {/* Reasoning */}
          {tool.reasoning && (
            <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/60 italic leading-relaxed">
              {tool.reasoning}
            </p>
          )}

          {/* Tool input */}
          {tool.input && Object.keys(tool.input).length > 0 && (
            <div className="space-y-0.5">
              <span className="text-[11px] font-medium tracking-[-0.07em] text-muted-foreground/50 uppercase">Input</span>
              <pre className="text-xs font-mono text-muted-foreground leading-relaxed whitespace-pre-wrap break-all bg-muted/50 rounded px-2 py-1.5 max-h-[200px] overflow-y-auto">
                {JSON.stringify(tool.input, null, 2)}
              </pre>
            </div>
          )}

          {/* v4 Tranche 6 — rich vault_search renderer. Falls through to the
              plain <pre> below when the payload is unparseable. */}
          {isVaultSearch && effectiveOutput && (
            <VaultSearchResults output={effectiveOutput} />
          )}

          {/* v4 Tranche 6 — rich vault_fetch renderer (mode-dispatched). Falls
              through to the plain <pre> below on parse failure or single_file
              mode (which the plain renderer still handles correctly). */}
          {isVaultFetch && effectiveOutput && (
            <VaultFetchResult output={effectiveOutput} />
          )}

          {/* Tool output (plain text). Hidden when a rich renderer above
              already consumed the payload — but kept as a fallback for
              anything the rich renderer returns null on. */}
          {tool.output && !isVaultSearch && !isVaultFetch && (
            <div className="space-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium tracking-[-0.07em] text-muted-foreground/50 uppercase">Output</span>
                {/* Truncation disclosure — SSE caps `output` at 4KB but sends
                    `full_size_bytes` with the real size. Click fetches the full
                    payload from /tool-results/{id} (shipped April 9 2026,
                    256KB persistence cap). Legacy messages (pre-April-9)
                    return 410 and show "unavailable" state. */}
                {canFetchFull && fullOutput === null && (
                  <button
                    type="button"
                    onClick={handleFetchFull}
                    disabled={isFetchingFull}
                    className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground/80 hover:text-foreground px-1.5 py-0.5 bg-muted/60 hover:bg-muted rounded transition-colors inline-flex items-center gap-1 disabled:opacity-60"
                    title="Fetch the full tool output"
                  >
                    {isFetchingFull && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                    Show full · {formatBytes(tool.full_size_bytes!)}
                  </button>
                )}
                {fullOutput && typeof fullOutput === 'object' && 'legacy' in fullOutput && (
                  <span
                    className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground/60 px-1.5 py-0.5 bg-muted/60 rounded"
                    title="This tool result predates full-output persistence (April 9, 2026)"
                  >
                    Full output unavailable
                  </span>
                )}
                {typeof fullOutput === 'string' && fullTruncated && (
                  <span
                    className="text-[10px] font-normal tracking-[-0.07em] text-amber-700 dark:text-amber-400 px-1.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 rounded"
                    title="Persistence cap is 256KB per tool call — larger outputs should be artifacts"
                  >
                    Capped at 256KB
                  </span>
                )}
              </div>
              <pre className="text-xs font-mono text-muted-foreground leading-relaxed whitespace-pre-wrap break-all bg-muted/50 rounded px-2 py-1.5 max-h-[200px] overflow-y-auto">
                {typeof fullOutput === 'string' ? fullOutput : tool.output}
              </pre>
            </div>
          )}

          {/* Calculator expression */}
          {tool.expression && (
            <p className="text-xs font-normal tracking-[-0.07em] text-foreground/80 leading-relaxed font-mono">
              {tool.expression} = {tool.result}
            </p>
          )}

          {/* Sources */}
          {tool.sources && tool.sources.length > 0 && (
            <div className="space-y-1">
              {tool.sources.map((source, idx) => {
                const sourceDomain = source.domain || (source.url ? new URL(source.url).hostname : '');
                return (
                  <div key={idx} className="flex items-center gap-2">
                    {sourceDomain && (
                      <img
                        src={`https://www.google.com/s2/favicons?sz=16&domain=${sourceDomain}`}
                        alt=""
                        className="w-3 h-3 flex-shrink-0"
                      />
                    )}
                    {source.url ? (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors truncate"
                      >
                        {source.title || source.url}
                      </a>
                    ) : (
                      <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground truncate">
                        {source.title}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

ToolCallCard.displayName = 'ToolCallCard';

export default ToolCallCard;
