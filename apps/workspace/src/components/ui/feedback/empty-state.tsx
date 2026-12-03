import * as React from "react";

import { cn } from "@/lib/utils";
import { WorkspaceCard } from '@/components/ui/data-display/card';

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
 * inline cards repeated across list surfaces so empty states stop
 * hand-rolling the same markup. Distinct from ErrorState: empty = a valid zero
 * result, not a failure.
 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <WorkspaceCard className={cn(
      "flex min-h-[320px] flex-col items-center justify-center px-6 py-16 text-center",
      className
    )}>
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center text-muted-foreground">{icon}</div>
      )}
      <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">{title}</h3>
      {description && (
        <p className={cn(
          "mx-auto mt-2 max-w-md text-sm font-normal tracking-[-0.025em] text-muted-foreground",
          action && "mb-6"
        )}>
          {description}
        </p>
      )}
      {action}
    </WorkspaceCard>
  );
}
