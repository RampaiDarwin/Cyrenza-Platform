import * as React from "react";

import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  /** Optional icon, rendered in a 16x16 slot above the title. */
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  /** Optional primary action (e.g. a button), rendered below the description. */
  action?: React.ReactNode;
  className?: string;
}

/**
 * EmptyState — the shared "nothing here yet" card. Factored verbatim from the
 * inline cards repeated across History/Briefs/Records so list surfaces stop
 * hand-rolling the same markup. Distinct from ErrorState: empty = a valid zero
 * result, not a failure.
 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("text-center py-20 border bg-card border-border", className)}>
      {icon && (
        <div className="inline-flex items-center justify-center w-16 h-16 mb-4">{icon}</div>
      )}
      <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">{title}</h3>
      {description && (
        <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto mb-6 text-muted-foreground">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
