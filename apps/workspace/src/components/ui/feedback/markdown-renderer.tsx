/**
 * MarkdownRenderer Component
 * 
 * Renders markdown content with Cyrenza typography styles.
 * Uses react-markdown with the EXACT same styling as Records/Encyclopedia.
 * Handles inline citations via CitationMarker component.
 */

import React, { useMemo } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { cn } from '@/lib/utils';
import { CitationMarker } from '@/components/ui/chat/citation-marker';
import type { CitationReference } from '@/lib/streaming/types';

export interface MarkdownRendererProps {
  /** The markdown content to render */
  content: string;
  /** Additional class names for the container */
  className?: string;
  /** Map of inline citations (marker -> citation reference) */
  citations?: Map<string, CitationReference>;
  /** Callback when a citation marker is clicked */
  onCitationClick?: (citation: CitationReference) => void;
}

/**
 * Process text to replace citation markers [1], [2], etc. with CitationMarker components
 */
function processCitations(
  text: string,
  citations?: Map<string, CitationReference>,
  onCitationClick?: (citation: CitationReference) => void
): React.ReactNode {
  if (!citations || !onCitationClick || !text) {
    return text;
  }

  const pattern = /(\[\d+\])/g;
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (part.match(/^\[\d+\]$/)) {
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
 * MarkdownRenderer - Uses react-markdown with exact same styling as Records/Encyclopedia
 */
export const MarkdownRenderer = React.memo<MarkdownRendererProps>(({
  content,
  className,
  citations,
  onCitationClick,
}) => {
  // Memoize component overrides — only re-create when citation handlers change
  const mdComponents = useMemo((): Components => ({
          h1: ({ children }) => (
            <h1 className="text-3xl font-bold tracking-tighter mt-8 mb-4 pb-2 border-b border-border text-foreground">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-medium tracking-tighter mt-5 mb-2 text-foreground">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-medium tracking-tighter mt-4 mb-2 text-foreground">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-base font-medium tracking-tighter mt-3 mb-1 text-foreground">
              {children}
            </h4>
          ),
          p: ({ children }) => {
            // Process children to handle citations
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processCitations(child, citations, onCitationClick);
              }
              return child;
            });
            return (
              <p className="text-sm font-normal tracking-tighter leading-relaxed mb-3 text-foreground">
                {processedChildren}
              </p>
            );
          },
          ul: ({ children }) => (
            <ul className="text-sm font-normal tracking-tighter leading-relaxed mb-3 ml-4 list-disc text-foreground">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="text-sm font-normal tracking-tighter leading-relaxed mb-3 ml-4 list-decimal text-foreground">
              {children}
            </ol>
          ),
          li: ({ children }) => {
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processCitations(child, citations, onCitationClick);
              }
              return child;
            });
            return (
              <li className="mb-1 tracking-tighter text-foreground">
                {processedChildren}
              </li>
            );
          },
          strong: ({ children }) => (
            <strong className="font-medium tracking-tighter text-foreground">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic">{children}</em>
          ),
          a: ({ href, children }) => (
            <a
              href={href ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-600 dark:text-violet-400 underline underline-offset-2 hover:text-violet-700 dark:hover:text-violet-300 tracking-tighter transition-colors"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 pl-4 italic my-4 tracking-tighter border-border text-muted-foreground">
              {children}
            </blockquote>
          ),
          code: ({ className, children }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code className="px-1.5 py-0.5 text-sm font-mono rounded bg-muted text-foreground">
                  {children}
                </code>
              );
            }
            return (
              <code className="block text-sm font-mono text-foreground">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="p-4 my-4 overflow-x-auto text-sm font-mono rounded bg-card border border-border">
              {children}
            </pre>
          ),
          // Table components - minimal style with borders
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto">
              <table className="w-full text-sm font-normal tracking-tighter border border-border">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-border">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody>
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="border-b border-border transition-colors hover:bg-accent">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 text-left text-xs font-normal tracking-tighter text-muted-foreground border-r border-border last:border-r-0">
              {children}
            </th>
          ),
          td: ({ children }) => {
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processCitations(child, citations, onCitationClick);
              }
              return child;
            });
            return (
              <td className="px-3 py-3 text-sm font-normal tracking-tighter text-foreground border-r border-border last:border-r-0">
                {processedChildren}
              </td>
            );
          },
  }), [citations, onCitationClick]);

  if (!content) return null;

  return (
    <div className={cn('max-w-none', className)}>
      <Markdown components={mdComponents}>
        {content}
      </Markdown>
    </div>
  );
});

MarkdownRenderer.displayName = 'MarkdownRenderer';

export default MarkdownRenderer;
