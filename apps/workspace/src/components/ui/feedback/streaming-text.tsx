/**
 * StreamingText Component
 * 
 * Renders text with a smooth typewriter animation for streaming responses.
 * Buffers incoming text and reveals it character-by-character at a readable pace.
 * Renders markdown in real-time using a markdown parser.
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { CitationReference } from '@/stores/chat/types';
import { CitationMarker } from '@/components/ui/chat/citation-marker';
import { MarkdownRenderer } from '@/components/ui/feedback/markdown-renderer';

interface StreamingTextProps {
  /** The text content to display */
  content: string;
  /** Whether the text is currently streaming */
  isStreaming?: boolean;
  /** Additional class names */
  className?: string;
  /** Characters revealed per second (default: 60 - readable typing speed) */
  charsPerSecond?: number;
  /** Whether to render markdown (default: true) */
  renderMarkdown?: boolean;
  /** Map of inline citations (marker -> citation reference) */
  inlineCitations?: Map<string, CitationReference>;
  /** Callback when a citation marker is clicked */
  onCitationClick?: (citation: CitationReference) => void;
}

/**
 * Process text to extract and render citation markers
 * Citation markers are patterns like [1], [2], etc.
 */
function processCitationMarkers(
  text: string,
  citations: Map<string, CitationReference> | undefined,
  onCitationClick: ((citation: CitationReference) => void) | undefined
): React.ReactNode {
  if (!citations || citations.size === 0 || !onCitationClick) {
    return text;
  }

  // Pattern to match citation markers like [1], [2], [source_name], etc.
  const citationPattern = /(\[\d+\]|\[[a-zA-Z_][a-zA-Z0-9_]*\])/g;
  const parts = text.split(citationPattern);

  return parts.map((part, index) => {
    // Check if this part is a citation marker
    if (part.match(/^\[\d+\]$/) || part.match(/^\[[a-zA-Z_][a-zA-Z0-9_]*\]$/)) {
      const citation = citations.get(part);
      if (citation) {
        return (
          <CitationMarker
            key={index}
            marker={part}
            citation={citation}
            onClick={onCitationClick}
          />
        );
      }
    }
    return part;
  });
}

/**
 * Smooth streaming text component with typewriter effect
 * 
 * Buffers incoming text and reveals it at a consistent, readable pace.
 * When streaming is complete, immediately shows all content.
 * Renders markdown in real-time.
 */
export const StreamingText: React.FC<StreamingTextProps> = ({
  content,
  isStreaming = false,
  className,
  charsPerSecond = 60,
  renderMarkdown = true,
  inlineCitations,
  onCitationClick,
}) => {
  const [displayedLength, setDisplayedLength] = useState(0);
  const targetContentRef = useRef(content);
  const animationFrameRef = useRef<number | null>(null);
  const lastUpdateRef = useRef(Date.now());
  
  // Update target when content changes
  useEffect(() => {
    targetContentRef.current = content;
  }, [content]);
  
  // Typewriter animation loop
  useEffect(() => {
    if (!isStreaming) {
      // When not streaming, show all content immediately
      setDisplayedLength(content.length);
      return;
    }
    
    const msPerChar = 1000 / charsPerSecond;
    
    const animate = () => {
      const now = Date.now();
      const elapsed = now - lastUpdateRef.current;
      const targetLength = targetContentRef.current.length;
      
      setDisplayedLength(prev => {
        if (prev >= targetLength) {
          // Caught up, keep animating in case more content arrives
          return prev;
        }
        
        // Calculate how many characters to add based on elapsed time
        const charsToAdd = Math.max(1, Math.floor(elapsed / msPerChar));
        const newLength = Math.min(prev + charsToAdd, targetLength);
        lastUpdateRef.current = now;
        
        return newLength;
      });
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    
    lastUpdateRef.current = Date.now();
    animationFrameRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isStreaming, charsPerSecond]);
  // ⬆ `content` deliberately omitted — the rAF loop reads targetContentRef
  
  // When streaming ends, ensure we show all content
  useEffect(() => {
    if (!isStreaming && displayedLength !== content.length) {
      setDisplayedLength(content.length);
    }
  }, [isStreaming, content.length, displayedLength]);

  // Get the displayed content
  const displayedContent = useMemo(() => {
    return content.slice(0, displayedLength);
  }, [content, displayedLength]);

  // -----------------------------------------------------------------------
  // Debounced markdown: during streaming, only re-parse markdown every ~120ms
  // to avoid 60fps AST rebuilds. When not streaming, sync immediately.
  // -----------------------------------------------------------------------
  const [debouncedMd, setDebouncedMd] = useState(content);
  const displayedContentRef = useRef('');

  // Keep ref in sync (cheap, no re-render)
  useEffect(() => {
    displayedContentRef.current = displayedContent;
  }, [displayedContent]);

  // Sync immediately when not streaming
  useEffect(() => {
    if (!isStreaming) {
      setDebouncedMd(displayedContent);
    }
  }, [isStreaming, displayedContent]);

  // Throttled polling during streaming (~8fps markdown updates)
  useEffect(() => {
    if (!isStreaming) return;
    setDebouncedMd(displayedContentRef.current); // Leading edge
    const id = setInterval(() => {
      setDebouncedMd(displayedContentRef.current);
    }, 120);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStreaming]);

  // During streaming, feed debounced content to markdown; otherwise use exact content
  const markdownInput = isStreaming ? debouncedMd : displayedContent;

  // Render the content with markdown and citations
  const renderedContent = useMemo(() => {
    if (renderMarkdown) {
      return (
        <MarkdownRenderer
          content={markdownInput}
          citations={inlineCitations}
          onCitationClick={onCitationClick}
        />
      );
    }
    // For non-markdown, use displayedContent for smooth char-by-char
    if (inlineCitations && onCitationClick) {
      return processCitationMarkers(displayedContent, inlineCitations, onCitationClick);
    }
    return displayedContent;
  }, [markdownInput, displayedContent, renderMarkdown, inlineCitations, onCitationClick]);

  return (
    <div className={cn('streaming-text', className)}>
      {renderedContent}
    </div>
  );
};

export default StreamingText;

