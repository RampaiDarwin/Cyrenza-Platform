import * as React from "react";

import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  /** Uppercase eyebrow, e.g. "Sessions unavailable". */
  label?: string;
  /** Short muted line beside the eyebrow, e.g. "The list could not be loaded." */
  title?: React.ReactNode;
  /** Reassurance paragraph — distinguishes a connection problem from data loss. */
  message?: React.ReactNode;
  /** Raw error string; truncated to 120 chars and shown beside the Retry button. */
  detail?: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** Narrow-rail variant (e.g. the workspace sidebar) — tighter padding/copy. */
  compact?: boolean;
  className?: string;
}

/**
 * ErrorState — the shared "couldn't load — retry" card. Factored from the
 * canonical Vault error card so list surfaces (History, the workspace sidebar,
 * …) render a real failure affordance instead of falling through to a
 * false-empty state on a backend outage.
 */
export function ErrorState({
  label = "Unavailable",
  title,
  message,
  detail,
  onRetry,
  retryLabel = "Retry",
  compact = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "border border-destructive/30 bg-destructive/5 rounded-md",
        compact ? "px-2.5 py-2" : "px-4 py-3",
        className,
      )}
    >
      <div className={cn("flex items-baseline gap-2", message || onRetry || detail ? "mb-2" : "")}>
        <span className="text-[10px] font-normal tracking-[-0.025em] uppercase text-destructive">
          {label}
        </span>
        {title && (
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">{title}</span>
        )}
      </div>
      {message && (
        <p
          className={cn(
            "font-normal tracking-[-0.025em] text-foreground",
            compact ? "text-xs" : "text-sm",
          )}
        >
          {message}
        </p>
      )}
      {(onRetry || detail) && (
        <div className={cn("flex items-center gap-2", message ? "mt-3" : "")}>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={cn(
                "inline-flex items-center font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors rounded-md",
                compact ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
              )}
            >
              {retryLabel}
            </button>
          )}
          {detail && !compact && (
            <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/70">
              {detail.slice(0, 120)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
