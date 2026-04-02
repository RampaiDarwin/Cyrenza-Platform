/**
 * MarkdownRenderer Component
 *
 * Renders markdown content with Cyrenza typography styles.
 * Uses react-markdown with the EXACT same styling as Records/Encyclopedia.
 * Handles inline citations via CitationMarker component.
 */

import React, { useMemo } from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';
import { CitationMarker } from '@/components/ui/chat/citation-marker';
import { LinkPreview } from '@/components/ui/chat/link-preview';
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
  /** Compact mode — smaller text for secondary content (reasoning, tool details) */
  compact?: boolean;
}

/**
 * Process text to replace citation markers [1], [2], [name], etc. with CitationMarker components.
 * Handles both numbered ([1]) and named ([source_name]) citation formats.
 */
/**
 * Matches citation patterns:
 * - [1] — simple source reference
 * - [1, ¶14] — source + paragraph
 * - [2, p.3, ¶42] — source + page + paragraph
 * - [1, ¶7-9] — source + paragraph range
 */
/**
 * Matches all citation patterns:
 * - [1]
 * - [1, ¶14]
 * - [2, p.3, ¶42]
 * - [1, ¶7-9]
 * - [1, ¶13-14, ¶22-32]  (multiple paragraph ranges)
 * - [search:3], [rag:2]
 */
const CITATION_RE = /(\[\d+(?:\s*,\s*(?:p\.?\s*\d+|¶\d+(?:\s*[-–]\s*\d+)?))+\]|\[\w+:\d+\]|\[\d+\])/g;

/**
 * Extract source_index and paragraph from a citation marker string.
 * Returns null if the string doesn't match expected format.
 */
function parseCitationMarker(marker: string): { sourceIndex: number; paragraph?: number; page?: number } | null {
  // Try full format: [N, p.P, ¶M] or [N, ¶M]
  const full = marker.match(/\[(\d+)(?:\s*,\s*p\.?\s*(\d+))?\s*,\s*¶(\d+)/);
  if (full) {
    return {
      sourceIndex: parseInt(full[1], 10),
      page: full[2] ? parseInt(full[2], 10) : undefined,
      paragraph: parseInt(full[3], 10),
    };
  }
  // Simple format: [N]
  const simple = marker.match(/^\[(\d+)\]$/);
  if (simple) {
    return { sourceIndex: parseInt(simple[1], 10) };
  }
  return null;
}

function processCitations(
  text: string,
  citations?: Map<string, CitationReference>,
  onCitationClick?: (citation: CitationReference) => void
): React.ReactNode {
  if (!text) return text;

  const parts = text.split(CITATION_RE);

  // No citation markers found — return plain text
  if (parts.length === 1) return text;

  return parts.map((part, index) => {
    if (/^\[\d+(?:\s*,\s*(?:p\.?\s*\d+|¶\d+(?:\s*[-–]\s*\d+)?))+\]$|^\[\w+:\d+\]$|^\[\d+\]$/.test(part)) {
      // Try exact marker match first (e.g. "[1, ¶14]")
      let citation = citations?.get(part);

      // Fallback: match by source_index + paragraph from the citation map
      if (!citation) {
        const parsed = parseCitationMarker(part);
        if (parsed && citations) {
          for (const [, c] of citations) {
            const loc = c.location;
            if (parsed.paragraph != null) {
              // Match by source_index (from marker text) and paragraph
              if (loc.paragraph === parsed.paragraph) {
                citation = c;
                break;
              }
            }
          }
        }
      }

      // Fallback: try simple [N] match
      if (!citation) {
        const simpleMarker = part.match(/^\[(\d+)\]$/);
        if (simpleMarker) {
          citation = citations?.get(part);
        }
      }

      if (citation && onCitationClick) {
        return (
          <CitationMarker
            key={index}
            marker={part}
            citation={citation}
            onClick={onCitationClick}
          />
        );
      }
      // No metadata — render as a styled superscript badge (non-interactive)
      const display = part.replace(/[\[\]]/g, '');
      return (
        <span
          key={index}
          className="inline text-[inherit] font-semibold leading-[inherit] tracking-[inherit] bg-foreground/[0.07] dark:bg-white/10 px-[4px] py-[1px] mx-[1px] select-none whitespace-nowrap"
        >
          {display}
        </span>
      );
    }
    return part;
  });
}

/**
 * MarkdownRenderer - Uses react-markdown with Cyrenza design system typography
 */
export const MarkdownRenderer = React.memo<MarkdownRendererProps>(({
  content,
  className,
  citations,
  onCitationClick,
  compact = false,
}) => {
  // Memoize component overrides — only re-create when citation handlers change
  const mdComponents = useMemo((): Components => compact ? ({
          // Compact mode — same text-sm as dropdown title, muted color
          h1: ({ children }) => (
            <h1 className="text-sm font-semibold tracking-[-0.07em] mt-3 mb-1 text-muted-foreground">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-semibold tracking-[-0.07em] mt-2 mb-1 text-muted-foreground">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-semibold tracking-[-0.07em] mt-2 mb-1 text-muted-foreground">{children}</h3>
          ),
          p: ({ children }) => (
            <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-2 text-muted-foreground">
              {processCitations(String(children || ''), citations, onCitationClick)}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-2 pl-4 list-disc space-y-0.5 text-muted-foreground">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-2 pl-4 list-decimal space-y-0.5 text-muted-foreground">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="text-sm font-normal tracking-[-0.07em] leading-relaxed text-muted-foreground">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 pl-3 italic my-2 text-sm tracking-[-0.07em] border-border text-muted-foreground/70">{children}</blockquote>
          ),
          code: ({ children, className: codeClassName }) => {
            if (codeClassName) {
              return <code className="block text-[10px] font-mono text-muted-foreground bg-muted p-2 rounded overflow-x-auto my-2">{children}</code>;
            }
            return <code className="bg-muted px-1 py-0.5 rounded text-[10px] font-mono text-muted-foreground">{children}</code>;
          },
          strong: ({ children }) => <strong className="font-semibold text-muted-foreground">{children}</strong>,
          em: ({ children }) => <em>{children}</em>,
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-xs underline text-muted-foreground hover:text-foreground">{children}</a>
          ),
        }) : ({
          h1: ({ children }) => (
            <h1 className="text-3xl font-semibold tracking-[-0.07em] mt-8 mb-4 pb-2 border-b border-border text-foreground">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-semibold tracking-[-0.07em] mt-6 mb-3 text-foreground">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold tracking-[-0.07em] mt-5 mb-2 text-foreground">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-base font-semibold tracking-[-0.07em] mt-3 mb-1 text-foreground">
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
              <p className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-4 text-foreground md:text-base">
                {processedChildren}
              </p>
            );
          },
          ul: ({ children }) => (
            <ul className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-4 pl-5 list-disc space-y-1 text-foreground md:text-base">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="text-sm font-normal tracking-[-0.07em] leading-relaxed mb-4 pl-5 list-decimal space-y-1 text-foreground md:text-base">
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
              <li className="mb-1 text-sm font-normal tracking-[-0.07em] leading-relaxed text-foreground md:text-base">
                {processedChildren}
              </li>
            );
          },
          strong: ({ children }) => (
            <strong className="font-semibold tracking-[-0.07em] text-foreground">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic">{children}</em>
          ),
          a: ({ href, children }) => {
            // Resolve backend API paths — agents write links like "/v1/artifacts/{id}/download"
            // which the browser would resolve against the frontend origin (wrong).
            let resolvedHref = href ?? '#';
            if (resolvedHref.startsWith('/v1/') || resolvedHref.startsWith('/api/v1/')) {
              const apiBase = typeof window !== 'undefined'
                ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
                    ? process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
                    : `${window.location.origin}/api/proxy`)
                : '';
              const path = resolvedHref.startsWith('/api/v1/') ? resolvedHref.slice(4) : resolvedHref;
              resolvedHref = `${apiBase}${path}`;
            }
            return (
              <LinkPreview
                href={resolvedHref}
                className="text-violet-600 dark:text-violet-400 underline underline-offset-2 hover:text-violet-700 dark:hover:text-violet-300 tracking-[-0.07em] transition-colors"
              >
                {children}
              </LinkPreview>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 pl-4 italic my-5 text-sm tracking-[-0.07em] border-border text-muted-foreground md:text-base">
              {children}
            </blockquote>
          ),
          code: ({ className, children }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code className="px-1.5 py-0.5 text-[0.875em] font-mono tracking-[-0.07em] bg-muted text-foreground">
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
            <pre className="p-4 my-4 overflow-x-auto text-sm font-mono leading-relaxed bg-card border border-border">
              {children}
            </pre>
          ),
          // Table components — minimal design matching Vault folder view
          table: ({ children }) => (
            <div className="relative w-full overflow-x-auto my-4">
              <table className="w-full text-sm font-normal tracking-[-0.07em]">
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
            <tbody className="divide-y divide-border/50">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr>
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 text-left text-xs font-normal tracking-[-0.07em] text-muted-foreground">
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
              <td className="px-3 py-3 align-middle text-sm font-normal tracking-[-0.07em] text-foreground">
                {processedChildren}
              </td>
            );
          },
          hr: () => (
            <hr className="my-6 border-t border-border/50" />
          ),
  }), [citations, onCitationClick, compact]);

  if (!content) return null;

  return (
    <div className={cn('max-w-none', className)}>
      <Markdown remarkPlugins={[remarkGfm]} components={mdComponents}>
        {content}
      </Markdown>
    </div>
  );
});

MarkdownRenderer.displayName = 'MarkdownRenderer';

export default MarkdownRenderer;
