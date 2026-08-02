/**
 * Presence — the "Thinking" shimmer + animated dots indicator that
 * shows above the message bubble when a turn is live and nothing
 * has landed yet (no working-log children, no prose). The bubble
 * header right above already attributes to the agent visually, so
 * we deliberately do NOT include the agent name here (the previous
 * "X is thinking" rendering was the third copy of the agent name
 * stacked on a turn start — the UX bug we fixed 2026-05-10).
 *
 * Phase 3 (2026-06-10) — long-turn UX. A full memo turn runs 10–15
 * minutes, so both indicators carry a ticking elapsed clock read from
 * `streaming.streamStartedAt`:
 *   - <Presence />   — pre-content ("Thinking ··· 41s")
 *   - <LiveElapsed /> — after content lands, a quiet "Working · 4m 12s"
 *     line that guarantees the turn never looks dead between events.
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D #2).
 */

import React, { useEffect, useState } from 'react';
import { useChatStore } from '@/stores';

/** "41s" under a minute, "4m 12s" after, "1h 02m" past the hour. */
function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min < 60) return `${min}m ${String(sec).padStart(2, '0')}s`;
  const hr = Math.floor(min / 60);
  return `${hr}h ${String(min % 60).padStart(2, '0')}m`;
}

/**
 * 1 Hz elapsed readout against `streaming.streamStartedAt`. Returns null
 * until the stream start is known or `minSeconds` has not yet passed.
 */
function useElapsedLabel(minSeconds = 0): string | null {
  const startedAt = useChatStore((s) => s.streaming.streamStartedAt);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!startedAt) return null;
  const elapsedMs = now - startedAt;
  if (elapsedMs < minSeconds * 1000) return null;
  return formatElapsed(elapsedMs);
}

export const Presence = React.memo(function Presence() {
  const elapsed = useElapsedLabel(3);

  return (
    <div className="flex items-center gap-2 text-sm font-normal tracking-[-0.025em] text-muted-foreground py-1">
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
      {elapsed && (
        <span className="text-xs text-muted-foreground/70 tabular-nums">{elapsed}</span>
      )}
    </div>
  );
});

/**
 * LiveElapsed — quiet heartbeat under a live turn once content exists.
 * Long stretches of a memo turn produce no visible novelty (synthesis,
 * artifact generation); this line keeps the turn visibly alive. Hidden
 * for the first 5 s so snappy turns never flash it.
 */
export const LiveElapsed = React.memo(function LiveElapsed() {
  const elapsed = useElapsedLabel(5);
  if (!elapsed) return null;

  return (
    <div className="flex items-center gap-2 py-0.5 text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/70">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60 animate-pulse flex-shrink-0" />
      <span>
        Working <span className="opacity-50">·</span>{' '}
        <span className="tabular-nums">{elapsed}</span>
      </span>
    </div>
  );
});
