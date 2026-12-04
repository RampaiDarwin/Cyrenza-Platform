import React from 'react';
import { StreamingText } from '@/components/ui/feedback/streaming-text';
import type { CitationReference } from '@/lib/streaming/types';

export interface ProseProps {
  proseContent: string;
  isLive: boolean;
  citationMap: Map<string, CitationReference> | undefined;
  onCitationClick: (citation: CitationReference) => void;
}

// A heading or historical plan flag is prose, not authority to create controls.
export const Prose = React.memo(function Prose({ proseContent, isLive, citationMap, onCitationClick }: ProseProps) {
  if (!proseContent) return null;
  return <div className="max-w-[72ch] text-sm md:text-base font-normal leading-relaxed text-foreground">
    <StreamingText content={proseContent} isStreaming={isLive} inlineCitations={citationMap} onCitationClick={onCitationClick} />
  </div>;
});
