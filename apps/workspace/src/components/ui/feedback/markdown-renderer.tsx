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
import type {
  CitationReference,
  ConsultationReference,
  FactReference,
} from '@/lib/streaming/types';

export interface MarkdownRendererProps {
  /** The markdown content to render */
  content: string;
  /** Additional class names for the container */
  className?: string;
  /**
   * Source / web citations (marker -> reference). Keyed by either the full
   * `[PROV:...]` / `[WEB:...]` marker string, or the numeric display form
   * (`[1]`, `[1, ¶14]`) once the backend has resolved the marker.
   */
  citations?: Map<string, CitationReference>;
  /**
   * Structured-fact citations. Keyed by the full `[FACT:fact_id:source_id:kind]`
   * marker. v4 late-April 2026 (Tranche 11).
   */
  factCitations?: Map<string, FactReference>;
  /**
   * Agent-to-agent consultation citations. Keyed by the full
   * `[CONSULT:consultation_id:from_agent:to_agent]` marker.
   * v4 late-April 2026 (Tranche 12).
   */
  consultCitations?: Map<string, ConsultationReference>;
  /** Callback when a citation marker is clicked */
  onCitationClick?: (citation: CitationReference) => void;
  /** Callback when a fact citation is clicked */
  onFactClick?: (fact: FactReference) => void;
  /** Callback when a consultation citation is clicked */
  onConsultClick?: (consult: ConsultationReference) => void;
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
 * - [1], [1, ¶14], [2, p.3, ¶42], [1, ¶7-9], [1, ¶13-14, ¶22-32]
 * - [search:3], [rag:2] (legacy)
 * - [PROV:...] — provenance marker (v4)
 * - [WEB:...]  — web-source marker (v4)
 * - [FACT:...] — structured-fact marker (v4 late-April 2026, Tranche 11)
 * - [CONSULT:...] — agent-to-agent consultation marker (v4 late-April 2026, Tranche 12)
 * - [FIRM:...] — firm-prior-work marker (v4 May 2026, Phase 11) — emitted by firm_knowledge_check
 * - [CAPIQ:...] — S&P Capital IQ runtime-connector marker (Cap 4, 2026-04-20)
 * - [WESTLAW:...] — Westlaw runtime-connector marker
 * - [COSTAR:...] — CoStar runtime-connector marker
 * - [?] — orphan sentinel (v4 late-April 2026, Tranche 12) — visible marker
 *   shown when a citation couldn't be resolved to a source
 */
// CITATION_RE matches every recognised citation/footnote pattern in agent
// output. Two flavours are supported in parallel:
//
//   1. **Legacy bracket-tag markers** (`[PROV:...]`, `[WEB:...]`, etc.) — the
//      pre-2026-05 wire format. Still emitted by some agents and present in
//      stored conversation history.
//
//   2. **Markdown footnote references** (`[^N]`, `[^WN]`, `[^FN]`, `[^ΦN]`,
//      `[^CN]`, `[^CapIQN]`, `[^WlwN]`, `[^CoStarN]`) — the 2026-05 wire
//      format. The backend now converts the raw markers into footnote-ref
//      syntax inline so prose stays clean. These render as superscript
//      clickable indicators that link into `message_delta.citations`.
//
// Calibration flags — Phase 3 (2026-06-10): the backend now renders
// `[ESTIMATE]`, `[ASSUMPTION: basis]` and `[UNVERIFIED]` as footnotes inside
// ARTIFACTS, but streamed CHAT prose still carries them raw — we style them
// as small amber chips (tooltip carries the basis). The other decoration
// markers (`[CONFIDENCE:...]`, `[VERIFY]`, `[SPECIALIST REVIEW]`) remain
// stripped server-side (cyrenza/pipeline/prov_streaming.py) and never reach
// the FE.
const CITATION_RE = /(\[(?:ESTIMATE|UNVERIFIED|ASSUMPTION(?::[^\]]*)?)\]|\[PROV:[^\]]+\]|\[WEB:[^\]]+\]|\[FACT:[^\]]+\]|\[CONSULT:[^\]]+\]|\[FIRM:[^\]]+\]|\[CAPIQ:[^\]]+\]|\[WESTLAW:[^\]]+\]|\[COSTAR:[^\]]+\]|\[\^[A-Za-zΦ]*\d+\]|\[\?\]|\[\d+(?:\s*,\s*(?:p\.?\s*\d+|¶\d+(?:\s*[-–]\s*\d+)?))+\]|\[\w+:\d+\]|\[\d+\])/g;

const CITATION_PART_RE = /^(\[(?:ESTIMATE|UNVERIFIED|ASSUMPTION(?::[^\]]*)?)\]|\[PROV:[^\]]+\]|\[WEB:[^\]]+\]|\[FACT:[^\]]+\]|\[CONSULT:[^\]]+\]|\[FIRM:[^\]]+\]|\[CAPIQ:[^\]]+\]|\[WESTLAW:[^\]]+\]|\[COSTAR:[^\]]+\]|\[\^[A-Za-zΦ]*\d+\]|\[\?\]|\[\d+(?:\s*,\s*(?:p\.?\s*\d+|¶\d+(?:\s*[-–]\s*\d+)?))+\]|\[\w+:\d+\]|\[\d+\])$/;

/**
 * Parse a calibration flag token into chip copy. Returns null when the part
 * is not a flag. The label stays short (basis clamped); the full basis rides
 * in the tooltip.
 */
const FLAG_PART_RE = /^\[(ESTIMATE|UNVERIFIED|ASSUMPTION)(?::\s*([^\]]*?)\s*)?\]$/;

function parseFlagToken(part: string): { label: string; title: string } | null {
  const m = part.match(FLAG_PART_RE);
  if (!m) return null;
  const kind = m[1];
  const basis = m[2]?.trim();
  switch (kind) {
    case 'ESTIMATE':
      return {
        label: 'estimate',
        title: 'A derived or approximated figure — not read directly from a source document.',
      };
    case 'UNVERIFIED':
      return {
        label: 'unverified',
        title: 'Could not be verified against the available sources.',
      };
    case 'ASSUMPTION':
    default:
      return {
        label: basis
          ? `assumption: ${basis.length > 36 ? `${basis.slice(0, 36)}…` : basis}`
          : 'assumption',
        title: basis
          ? `Assumption — ${basis}`
          : 'An assumption the model made explicit rather than sourcing.',
      };
  }
}

/** Parse a markdown footnote-ref like `[^1]`, `[^W3]`, `[^Φ2]`, `[^CapIQ4]`
 *  into its prefix + numeric suffix. Returns null on malformed input. */
function parseFootnoteRef(part: string): { prefix: string; n: number } | null {
  const m = part.match(/^\[\^([A-Za-zΦ]*)(\d+)\]$/);
  if (!m) return null;
  return { prefix: m[1] || '', n: parseInt(m[2], 10) };
}

/**
 * Per-connector prefix used in the rendered chip. CapIQ → `CAP`, Westlaw →
 * `WL`, CoStar → `CS`. The numeric suffix comes from a counter kept in the
 * `processCitations` closure so successive instances render as `CAP1`,
 * `CAP2`, `WL1`, `CS1`, etc.
 */
const CONNECTOR_PREFIX = {
  capiq: 'CAP',
  westlaw: 'WL',
  costar: 'CS',
} as const;

function markerConnector(part: string): keyof typeof CONNECTOR_PREFIX | null {
  if (part.startsWith('[CAPIQ:')) return 'capiq';
  if (part.startsWith('[WESTLAW:')) return 'westlaw';
  if (part.startsWith('[COSTAR:')) return 'costar';
  return null;
}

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

/** Display index lookup — maps a full `[FACT:...]` / `[CONSULT:...]` marker to its position. */
function displayIndex(marker: string, map: Map<string, unknown> | undefined): number {
  if (!map) return 1;
  let i = 1;
  for (const key of map.keys()) {
    if (key === marker) return i;
    i += 1;
  }
  return i;
}

interface CitationContext {
  citations?: Map<string, CitationReference>;
  factCitations?: Map<string, FactReference>;
  consultCitations?: Map<string, ConsultationReference>;
  onCitationClick?: (citation: CitationReference) => void;
  onFactClick?: (fact: FactReference) => void;
  onConsultClick?: (consult: ConsultationReference) => void;
}

function processCitations(text: string, ctx: CitationContext): React.ReactNode {
  if (!text) return text;

  const parts = text.split(CITATION_RE);

  if (parts.length === 1) return text;

  // Per-connector counters so successive markers render as
  // `CAP1`, `CAP2`, `WL1`, `CS1`. Kept in a local closure so each call to
  // `processCitations` (i.e. each paragraph / list item / cell) restarts
  // at 1 — the backend's resolved metadata is the source of truth for
  // de-duplication across a whole message; this counter is display-only.
  const connectorCounters: Record<keyof typeof CONNECTOR_PREFIX, number> = {
    capiq: 0,
    westlaw: 0,
    costar: 0,
  };

  return parts.map((part, index) => {
    if (!CITATION_PART_RE.test(part)) return part;

    // --- Calibration flags — [ESTIMATE] / [ASSUMPTION: basis] / [UNVERIFIED].
    //     Phase 3 (2026-06-10): raw in streamed chat prose; styled as small
    //     amber chips so no bracket token is ever user-visible. ---
    const flag = parseFlagToken(part);
    if (flag) {
      return (
        <span
          key={index}
          role="note"
          aria-label={flag.title}
          title={flag.title}
          className="inline-flex items-center px-1 py-px mx-[1px] text-[10px] font-medium leading-none tracking-[-0.04em] bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 rounded-sm select-none whitespace-nowrap align-baseline"
        >
          {flag.label}
        </span>
      );
    }

    // --- Markdown footnote-style citation refs — [^N], [^Wn], [^Fn], [^Φn],
    //     [^Cn], [^CapIQn], [^Wlwn], [^CoStarn]. v4 2026-05.
    //     Render as a small superscript that links to the source via
    //     `onCitationClick` when the citation is in the per-message map.
    //     The map can be keyed by either the footnote ref string itself
    //     ("[^W3]") or by the legacy raw marker — we try both.
    if (part.startsWith('[^')) {
      const ref = parseFootnoteRef(part);
      if (!ref) return null;
      const display = `${ref.prefix}${ref.n}`;
      const matched = ctx.citations?.get(part);
      if (matched && ctx.onCitationClick) {
        return (
          <CitationMarker
            key={index}
            marker={part}
            citation={matched}
            onClick={ctx.onCitationClick}
            displayText={display}
          />
        );
      }
      return (
        <sup
          key={index}
          aria-label={`Footnote ${display}`}
          className="inline-flex items-center justify-center min-w-[14px] h-[14px] px-[3px] mx-[1px] text-[9px] font-medium leading-none bg-muted text-muted-foreground select-none whitespace-nowrap align-baseline"
        >
          {display}
        </sup>
      );
    }

    // --- Orphan sentinel [?] — visible marker when provenance resolver failed ---
    if (part === '[?]') {
      return (
        <span
          key={index}
          role="img"
          aria-label="Unresolved citation"
          title="Citation could not be resolved to a source. This artifact will be flagged as failed review."
          className="inline-flex items-center justify-center min-w-[14px] h-[14px] px-[3px] mx-[1px] text-[9px] font-semibold leading-none bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 select-none whitespace-nowrap align-baseline"
        >
          ?
        </span>
      );
    }

    // [FACT:...], [CONSULT:...], and [FIRM:...] markers are stripped from
    // rendered output. Parsing kept so the raw marker text doesn't leak through.
    if (part.startsWith('[FACT:') || part.startsWith('[CONSULT:') || part.startsWith('[FIRM:')) {
      return null;
    }

    // --- Runtime-connector markers (Cap 4, 2026-04-20) ---
    const connector = markerConnector(part);
    if (connector) {
      connectorCounters[connector] += 1;
      const displayText = `${CONNECTOR_PREFIX[connector]}${connectorCounters[connector]}`;
      const connectorCitation = ctx.citations?.get(part);
      if (connectorCitation && ctx.onCitationClick) {
        return (
          <CitationMarker
            key={index}
            marker={part}
            citation={connectorCitation}
            onClick={ctx.onCitationClick}
            displayText={displayText}
          />
        );
      }
      // No resolved metadata — still show the styled badge so users see the
      // numbered reference. Click is a no-op in this branch.
      return (
        <span
          key={index}
          data-source-type="runtime"
          data-connector={connector}
          className="inline text-[inherit] font-semibold leading-[inherit] tracking-[inherit] bg-foreground/[0.07] dark:bg-white/10 px-[4px] py-[1px] mx-[1px] select-none whitespace-nowrap"
        >
          {displayText}
        </span>
      );
    }

    // --- [PROV:...], [WEB:...], [1], [1, ¶14], [search:3]... ---
    let citation = ctx.citations?.get(part);

    // Fallback: match by source_index + paragraph from the citation map
    if (!citation && ctx.citations) {
      const parsed = parseCitationMarker(part);
      if (parsed) {
        for (const [, c] of ctx.citations) {
          const loc = c.location;
          if (parsed.paragraph != null && loc.paragraph === parsed.paragraph) {
            citation = c;
            break;
          }
        }
      }
    }

    if (citation && ctx.onCitationClick) {
      return (
        <CitationMarker
          key={index}
          marker={part}
          citation={citation}
          onClick={ctx.onCitationClick}
        />
      );
    }

    // No metadata — render as styled superscript badge (non-interactive).
    // Web citations still expose trust-tier data attributes when available.
    const display = part.startsWith('[WEB:') || part.startsWith('[PROV:')
      ? '•'
      : part.replace(/[\[\]]/g, '');
    return (
      <span
        key={index}
        data-trust-tier={citation?.trust_tier}
        data-trust-label={citation?.trust_label}
        className="inline text-[inherit] font-semibold leading-[inherit] tracking-[inherit] bg-foreground/[0.07] dark:bg-white/10 px-[4px] py-[1px] mx-[1px] select-none whitespace-nowrap"
      >
        {display}
      </span>
    );
  });
}

/**
 * MarkdownRenderer - Uses react-markdown with Cyrenza design system typography
 */
export const MarkdownRenderer = React.memo<MarkdownRendererProps>(({
  content,
  className,
  citations,
  factCitations,
  consultCitations,
  onCitationClick,
  onFactClick,
  onConsultClick,
  compact = false,
}) => {
  const citationCtx = useMemo<CitationContext>(
    () => ({
      citations,
      factCitations,
      consultCitations,
      onCitationClick,
      onFactClick,
      onConsultClick,
    }),
    [citations, factCitations, consultCitations, onCitationClick, onFactClick, onConsultClick],
  );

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
              {processCitations(String(children || ''), citationCtx)}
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
          // Heading scale tuned for chat / streamed responses, not long-form
          // documents. Claude.ai and ChatGPT both render markdown headings
          // as subtle inline section markers — no magazine-style hierarchy.
          // H1 ~1.15× body, H2 = body weight bumped to semibold, H3/H4 = body
          // size, just bold. Tight margins so paragraphs flow continuously.
          h1: ({ children }) => (
            <h1 className="text-base md:text-lg font-semibold tracking-[-0.07em] mt-5 mb-2 text-foreground">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm md:text-base font-semibold tracking-[-0.07em] mt-4 mb-2 text-foreground">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm md:text-base font-semibold tracking-[-0.07em] mt-3 mb-1.5 text-foreground">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-sm md:text-base font-semibold tracking-[-0.07em] mt-3 mb-1 text-foreground">
              {children}
            </h4>
          ),
          p: ({ children }) => {
            // Process children to handle citations
            const processedChildren = React.Children.map(children, (child) => {
              if (typeof child === 'string') {
                return processCitations(child, citationCtx);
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
                return processCitations(child, citationCtx);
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
                return processCitations(child, citationCtx);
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
  }), [citationCtx, compact]);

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
