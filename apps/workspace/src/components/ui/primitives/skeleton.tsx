import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Skeleton — a content-shaped loading placeholder. Use width/height utilities
 * via `className` to match the geometry of the real row/field it stands in for,
 * so the list shape is visible while fetching and there is no layout shift when
 * data arrives. Replaces bare spinner-on-blank loaders across list surfaces.
 */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted/60", className)}
      aria-hidden="true"
      {...props}
    />
  );
}

export { Skeleton };
