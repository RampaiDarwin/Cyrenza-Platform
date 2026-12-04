import { useLayoutEffect } from 'react';
import { useProgressiveText } from '@/hooks/useProgressiveText';
import { parseFlags } from '@/lib/conversation/flags';
import type { CitationReference } from '@/lib/streaming/types';
import { WorkDisclosure, separateWorkNotes } from './WorkDisclosure';
import { Prose } from './Prose';

export function AssistantResponse({ content, isLive, presentationKey, notes, durationMs, interrupted, citationMap, onCitationClick, onPresented, pausePresentation }: {
  content: string;
  isLive: boolean;
  presentationKey?: string;
  notes?: string[];
  durationMs?: number;
  interrupted?: boolean;
  citationMap?: Map<string, CitationReference>;
  onCitationClick: (citation: CitationReference) => void;
  onPresented?: (key: string) => void;
  pausePresentation?: boolean;
}) {
  const display = useProgressiveText(content, isLive, presentationKey, pausePresentation);
  const presenting = isLive || display.revealing;
  const flags = parseFlags(display.text);
  const completedText = flags.flags?.length
    ? `${flags.content}\n\nImportant considerations: ${flags.flags.join('; ')}`
    : flags.content;
  const separated = separateWorkNotes(presenting ? display.text : completedText, notes);
  useLayoutEffect(() => {
    if (presentationKey && !isLive && !display.revealing) onPresented?.(presentationKey);
  }, [presentationKey, isLive, display.revealing, onPresented]);

  return <div data-response-revealing={display.revealing || undefined}>
    <WorkDisclosure isLive={isLive} durationMs={durationMs} interrupted={interrupted}
      hasExplanation={!presenting && Boolean(separated.explanation)}>
      {!presenting && <Prose proseContent={separated.explanation} isLive={false} citationMap={citationMap} onCitationClick={onCitationClick} />}
    </WorkDisclosure>
    {/* Live prose stays in the reading area, never inside a closed disclosure. */}
    <Prose proseContent={presenting ? display.text : separated.answer} isLive={presenting}
      citationMap={citationMap} onCitationClick={onCitationClick} />
  </div>;
}
