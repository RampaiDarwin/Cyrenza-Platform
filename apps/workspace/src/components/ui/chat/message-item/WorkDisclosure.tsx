import { useEffect, useRef, type ReactNode } from 'react';
import { CaretRight } from '@phosphor-icons/react';

export function separateWorkNotes(content: string, notes: string[] = []) {
  let answer = content;
  const retained: string[] = [];
  for (const note of notes) {
    // Only remove an exact public prefix. Never infer or summarize reasoning.
    if (!answer.trimStart().startsWith(note.trim())) break;
    answer = answer.trimStart().slice(note.trim().length);
    retained.push(note);
  }
  return { answer: answer.trimStart(), explanation: retained.join('\n\n') };
}

function elapsedLabel(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  if (seconds < 1) return 'less than a second';
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m${seconds % 60 ? ` ${seconds % 60}s` : ''}`;
}

/** One outward-explanation disclosure, not private chain-of-thought. */
export function WorkDisclosure({ isLive, durationMs, interrupted, hasExplanation, children }: {
  isLive: boolean; durationMs?: number; interrupted?: boolean;
  hasExplanation: boolean; children?: ReactNode;
}) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!isLive && disclosure.current) disclosure.current.open = false;
  }, [isLive]);
  if (!isLive && durationMs == null && !hasExplanation) return null;
  const label = isLive ? 'Thinking' : durationMs != null
    ? `${interrupted ? 'Stopped after' : 'Worked for'} ${elapsedLabel(durationMs)}`
    : 'About this response';
  if (!hasExplanation) return <p className="mb-3 text-sm text-muted-foreground"><span className={isLive ? 'animate-shimmer thinking-shimmer' : undefined}>{label}</span></p>;
  return <details ref={disclosure} className="group mb-3 text-sm text-muted-foreground">
    <summary className="inline-flex list-none cursor-pointer items-center gap-1.5 font-normal [&::-webkit-details-marker]:hidden">
      <CaretRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-open:rotate-90" />
      <span className={isLive ? 'animate-shimmer thinking-shimmer' : undefined}>{label}</span>
    </summary>
    <div className="mt-3 border-l border-border pl-4">{children}</div>
  </details>;
}
