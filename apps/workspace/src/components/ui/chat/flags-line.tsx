/**
 * FlagsLine — small italic line below the response.
 *
 * The agent ends substantive deliverables with `Flags: …` or `Flags: none.`.
 * Stable presence is itself a trust signal — render the empty case explicitly
 * so the user sees the agent considered outside-artifact risks even when
 * there were none. Per the brief: small, italic, slightly muted, one paragraph.
 */

import React from 'react';
import { cn } from '@/lib/utils';

export interface FlagsLineProps {
  /** Parsed flag bullets from parseFlags(). `null` = no Flags line in prose. */
  flags: string[] | null;
  className?: string;
}

export const FlagsLine: React.FC<FlagsLineProps> = React.memo(({ flags, className }) => {
  if (flags === null) return null;
  return (
    <p
      className={cn(
        'mt-3 text-xs italic font-normal tracking-[-0.025em] text-muted-foreground leading-relaxed',
        className,
      )}
    >
      <span className="not-italic">Flags:</span>{' '}
      {flags.length === 0
        ? 'none.'
        : flags.map((f, i) => (
            <span key={i}>
              {i > 0 && '; '}
              {flags.length > 1 && `(${i + 1}) `}
              {f}
            </span>
          ))}
    </p>
  );
});

FlagsLine.displayName = 'FlagsLine';

export default FlagsLine;
