/**
 * Presence — the "Thinking" shimmer + animated dots indicator that
 * shows above the message bubble when a turn is live and nothing
 * has landed yet (no working-log children, no prose). The bubble
 * header right above already attributes to the agent visually, so
 * we deliberately do NOT include the agent name here (the previous
 * "X is thinking" rendering was the third copy of the agent name
 * stacked on a turn start — the UX bug we fixed 2026-05-10).
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D #2).
 */

import React from 'react';

export const Presence = React.memo(function Presence() {
  return (
    <div className="flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-muted-foreground py-1">
      <span className="animate-shimmer">Thinking</span>
      <span className="inline-flex items-baseline gap-0.5">
        <span
          className="w-1 h-1 rounded-full bg-muted-foreground/60"
          style={{ animation: 'cursorBlink 1.2s steps(1) infinite' }}
        />
        <span
          className="w-1 h-1 rounded-full bg-muted-foreground/60"
          style={{ animation: 'cursorBlink 1.2s steps(1) infinite 0.2s' }}
        />
        <span
          className="w-1 h-1 rounded-full bg-muted-foreground/60"
          style={{ animation: 'cursorBlink 1.2s steps(1) infinite 0.4s' }}
        />
      </span>
    </div>
  );
});
