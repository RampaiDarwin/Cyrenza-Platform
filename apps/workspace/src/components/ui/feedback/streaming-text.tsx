/**
 * StreamingText Component
 * 
 * Renders text with a smooth typewriter animation for streaming responses.
 * Buffers incoming text and reveals it character-by-character at a readable pace.
 * Renders markdown in real-time using a markdown parser.
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { cn } from '@/lib/utils';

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
}

/**
 * Simple markdown renderer for streaming content
 * Handles basic markdown: bold, italic, code, links, headers, lists
 */
function renderSimpleMarkdown(text: string): React.ReactNode {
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
        {processInlineMarkdown(part)}
      </React.Fragment>
    );
  });
}

/**
 * Process inline markdown elements: bold, italic, links, plain URLs, emails
 */
function processInlineMarkdown(text: string): React.ReactNode {
  if (!text) return null;
  
  // Split by markdown patterns AND plain URLs/emails
  // Order matters: check markdown links first, then plain URLs, then emails
  const patterns = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|(?:https?:\/\/|www\.)[^\s<>"{}|\\^`[\]]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
  const parts = text.split(patterns);
  
  return parts.map((part, index) => {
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
    
    // Plain text - handle line breaks and headers
    return processLineContent(part, index);
  });
}

/**
 * Process line-level content: headers, lists, line breaks
 */
function processLineContent(text: string, key: number): React.ReactNode {
  const lines = text.split('\n');
  
  return lines.map((line, lineIndex) => {
    const isLast = lineIndex === lines.length - 1;
    
    // Headers
    if (line.startsWith('### ')) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span className="font-medium">{line.slice(4)}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    if (line.startsWith('## ')) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span className="font-medium text-lg">{line.slice(3)}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    if (line.startsWith('# ')) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span className="font-medium text-xl">{line.slice(2)}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    
    // List items
    if (line.match(/^[-*]\s/)) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span>• {line.slice(2)}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    if (line.match(/^\d+\.\s/)) {
      return (
        <React.Fragment key={`${key}-${lineIndex}`}>
          <span>{line}</span>
          {!isLast && <br />}
        </React.Fragment>
      );
    }
    
    // Plain line
    return (
      <React.Fragment key={`${key}-${lineIndex}`}>
        {line}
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

  // Render the content
  const renderedContent = useMemo(() => {
    if (renderMarkdown) {
      return renderSimpleMarkdown(displayedContent);
    }
    return displayedContent;
  }, [displayedContent, renderMarkdown]);

  return (
    <span className={cn('whitespace-pre-wrap', className)}>
      {renderedContent}
    </span>
  );
};

export default StreamingText;

