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
 * Simple markdown renderer for streaming content
 * Handles basic markdown: bold, italic, code, links, headers, lists
 */
function renderSimpleMarkdown(
  text: string,
  citations?: Map<string, CitationReference>,
  onCitationClick?: (citation: CitationReference) => void
): React.ReactNode {
  if (!text) return null;
  
  // Split by code blocks first (preserve them)
  const parts = text.split(/(```[\s\S]*?```|`[^`]+`)/g);
  
  return parts.map((part, index) => {
    // Code blocks
    if (part.startsWith('```') && part.endsWith('```')) {
      const code = part.slice(3, -3);
      const firstNewline = code.indexOf('\n');
      // Skip language identifier on first line if present
      const codeContent = firstNewline > 0 ? code.slice(firstNewline + 1) : code;
      return (
        <pre key={index} className="bg-muted rounded px-3 py-2 my-2 overflow-x-auto">
          <code className="text-xs font-mono">{codeContent}</code>
        </pre>
      );
    }
    
    // Inline code
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} className="bg-muted rounded px-1 py-0.5 text-xs font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    
    // Process inline markdown
    return (
      <React.Fragment key={index}>
        {processInlineMarkdown(part, citations, onCitationClick)}
      </React.Fragment>
    );
  });
}

/**
 * Process inline markdown elements: bold, italic, links, plain URLs, emails, and citations
 */
function processInlineMarkdown(
  text: string,
  citations?: Map<string, CitationReference>,
  onCitationClick?: (citation: CitationReference) => void
): React.ReactNode {
  if (!text) return null;
  
  // Split by markdown patterns AND plain URLs/emails AND citation markers
  // Order matters: check markdown links first, then plain URLs, then emails, then citations
  const patterns = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|\[\d+\])/g;
  const parts = text.split(patterns);
  
  return parts.map((part, index) => {
    // Citation markers like [1], [2], etc.
    if (part.match(/^\[\d+\]$/)) {
      if (citations && onCitationClick) {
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
      // If no citation found, render as plain text
      return part;
    }
    
    // Bold
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    
    // Italic
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    
    // Markdown links [text](url)
    const linkMatch = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
    if (linkMatch) {
      return (
        <a 
          key={index} 
          href={linkMatch[2]} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-violet-600 dark:text-violet-400 underline underline-offset-2 hover:text-violet-700 dark:hover:text-violet-300"
        >
          {linkMatch[1]}
        </a>
      );
    }
    
    // Plain URLs (http, https, www)
    if (part.match(/^(?:https?:\/\/|www\.)/)) {
      const href = part.startsWith('http') ? part : `https://${part}`;
      return (
        <a 
          key={index} 
          href={href} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-violet-600 dark:text-violet-400 underline underline-offset-2 hover:text-violet-700 dark:hover:text-violet-300"
        >
          {part}
        </a>
      );
    }
    
    // Email addresses
    if (part.match(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)) {
      return (
        <a 
          key={index} 
          href={`mailto:${part}`}
          className="text-violet-600 dark:text-violet-400 underline underline-offset-2 hover:text-violet-700 dark:hover:text-violet-300"
        >
          {part}
        </a>
      );
    }
    
    // Plain text - handle line breaks and headers (pass citations through for nested processing)
    return processLineContent(part, index, citations, onCitationClick);
  });
}

/**
 * Process line-level content: headers, lists, line breaks
 * Also processes any remaining citation markers within lines
 */
function processLineContent(
  text: string,
  key: number,
  citations?: Map<string, CitationReference>,
  onCitationClick?: (citation: CitationReference) => void
): React.ReactNode {
  const lines = text.split('\n');
  
  // Helper to process text that might contain citation markers
  const processWithCitations = (content: string): React.ReactNode => {
    return processCitationMarkers(content, citations, onCitationClick);
  };
  
  return lines.map((line, lineIndex) => {
    const isLast = lineIndex === lines.length - 1;
    
    // Headers
    if (line.startsWith('### ')) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span className="font-medium">{processWithCitations(line.slice(4))}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span className="font-medium text-lg">{processWithCitations(line.slice(3))}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    if (line.startsWith('# ')) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span className="font-medium text-xl">{processWithCitations(line.slice(2))}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    
    // List items
    if (line.match(/^[-*]\s/)) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span>• {processWithCitations(line.slice(2))}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    if (line.match(/^\d+\.\s/)) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span>{processWithCitations(line)}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    
    // Plain line - process for any remaining citation markers
    return (
      <React.Fragment key={`${key}-${lineIndex}`}>
        {processWithCitations(line)}
        {!isLast && <br />}
      </React.Fragment>
    );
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
  }, [isStreaming, charsPerSecond, content]);
  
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

  // Render the content with markdown and citations
  const renderedContent = useMemo(() => {
    if (renderMarkdown) {
      // Use MarkdownRenderer for proper typography
      return (
        <MarkdownRenderer
          content={displayedContent}
          citations={inlineCitations}
          onCitationClick={onCitationClick}
        />
      );
    }
    // Even without markdown, process citations
    if (inlineCitations && onCitationClick) {
      return processCitationMarkers(displayedContent, inlineCitations, onCitationClick);
    }
    return displayedContent;
  }, [displayedContent, renderMarkdown, inlineCitations, onCitationClick]);

  return (
    <div className={cn('streaming-text', className)}>
      {renderedContent}
    </div>
  );
};

export default StreamingText;

