/**
 * CitationPanel — slide-in side panel for inline footnote refs.
 *
 * Triggered by clicking a `[^N]` / `[^Wn]` / `[^Fn]` / `[^Φn]` / `[^Cn]` /
 * `[^CapIQn]` / `[^Wlwn]` / `[^CoStarn]` in chat output. The panel slides
 * in from the right (480px wide on desktop, full-width on mobile),
 * shows the cited source with type-aware detail, and replaces (not stacks)
 * when a different footnote is clicked. Closes on X / Esc / outside click.
 *
 * 2026-05 brief — supersedes the prior list-then-detail pattern.
 */

import React, { useEffect } from 'react';
import {
  X,
  FileText,
  Globe,
  Eye,
  ExternalLink,
  Database,
  Users,
  ScrollText,
  BarChart3,
} from 'lucide-react';
import { useUIStore } from '@/stores';
import type { SelectedDocument, SelectedCitation } from '@/stores/ui/types';

// =============================================================================
// HEADER LABEL + ICON PER SOURCE TYPE
// =============================================================================

function headerForCitation(c: SelectedCitation): {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
} {
  // v4 May 2026 — the wire `kind` is the most reliable signal. Falls back to
  // the footnote-marker prefix for legacy stored history, then source_type.
  if (c.kind === 'prov') return { icon: FileText, label: 'Vault File' };
  if (c.kind === 'web') return { icon: Globe, label: 'Web Source' };
  if (c.kind === 'fact') return { icon: BarChart3, label: 'Fact' };

  if (c.marker.startsWith('[^W')) return { icon: Globe, label: 'Web Source' };
  if (c.marker.startsWith('[^F')) return { icon: BarChart3, label: 'Fact' };
  if (c.marker.startsWith('[^Φ')) return { icon: ScrollText, label: 'Firm Prior Work' };
  if (c.marker.startsWith('[^C')) return { icon: Users, label: 'Consultation' };
  if (c.marker.startsWith('[^CapIQ')) return { icon: BarChart3, label: 'Capital IQ' };
  if (c.marker.startsWith('[^Wlw')) return { icon: ScrollText, label: 'Westlaw' };
  if (c.marker.startsWith('[^CoStar')) return { icon: Database, label: 'CoStar' };

  switch (c.source_type) {
    case 'web':
      return { icon: Globe, label: 'Web Source' };
    case 'fact':
      return { icon: BarChart3, label: 'Fact' };
    case 'firm':
      return { icon: ScrollText, label: 'Firm Prior Work' };
    case 'consultation':
      return { icon: Users, label: 'Consultation' };
    case 'database':
    case 'runtime_financial':
    case 'runtime_legal':
    case 'runtime_realestate':
      return { icon: Database, label: 'Data Source' };
    default:
      return { icon: FileText, label: 'Vault File' };
  }
}

// =============================================================================
// TRUST TIER BADGE (web sources)
// =============================================================================

const TRUST_TIER_BADGE: Record<
  number,
  { label: string; className: string }
> = {
  1: { label: 'Primary', className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' },
  2: { label: 'Secondary', className: 'bg-foreground/10 text-muted-foreground' },
  3: { label: 'Unclassified', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  4: { label: 'Untrusted', className: 'bg-red-500/15 text-red-700 dark:text-red-400' },
};

// =============================================================================
// CITATION PANEL
// =============================================================================

interface CitationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const CitationPanel: React.FC<CitationPanelProps> = ({ isOpen, onClose }) => {
  const selectedCitation = useUIStore((state) => state.workspaceUI.selectedCitation);
  const openDocPanel = useUIStore((state) => state.openDocPanel);

  // Esc key → close. Listening at document level so it works whether the
  // panel itself has focus or not.
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen || !selectedCitation) return null;

  const c = selectedCitation;
  const { icon: HeaderIcon, label: headerLabel } = headerForCitation(c);

  // Kind detection — `c.kind` (v4 May 2026 wire) wins when present, else
  // marker prefix, else source_type. The whole panel routes off this so
  // every section reads the same signal.
  const kind: 'prov' | 'web' | 'fact' | 'firm' | 'consultation' | 'domain-native' | 'unknown' =
    c.kind === 'prov' ? 'prov'
    : c.kind === 'web' ? 'web'
    : c.kind === 'fact' ? 'fact'
    : c.marker.startsWith('[^W') ? 'web'
    : c.marker.startsWith('[^F') ? 'fact'
    : c.marker.startsWith('[^Φ') ? 'firm'
    : c.marker.startsWith('[^C') ? 'consultation'
    : c.marker.startsWith('[^CapIQ') || c.marker.startsWith('[^Wlw') || c.marker.startsWith('[^CoStar') ? 'domain-native'
    : c.source_type === 'web' ? 'web'
    : c.source_type === 'fact' ? 'fact'
    : c.source_type === 'firm' ? 'firm'
    : c.source_type === 'consultation' ? 'consultation'
    : c.source_type === 'runtime_financial' || c.source_type === 'runtime_legal' || c.source_type === 'runtime_realestate' ? 'domain-native'
    : c.source_type === 'document' || c.source_type === 'database' || c.source_type === 'knowledge_base' ? 'prov'
    : 'unknown';

  // Preview body — single source of truth for the snippet block. Enriched
  // wire ships `preview`; legacy `text` covers stored history and
  // consultation answers (where `answer` carries the body).
  const previewText = c.preview ?? c.text ?? c.answer ?? '';

  // Pretty subtype label for FACT citations.
  const factSubtype =
    c.kind_subtype === 'knowledge_graph' ? 'Knowledge graph'
    : c.kind_subtype === 'answer_box' ? 'Answer box'
    : c.kind_subtype === 'aggregate' ? 'Aggregate'
    : c.kind_subtype;

  // Whether a kind-specific CTA is renderable. Lifted to a local so the
  // footer JSX stays a flat `{showFooter && <div>...}` — SWC's JSX parser
  // chokes on a multi-line parenthesized boolean attached to a `&& (<div>` tail.
  const showFooter =
    (kind === 'web' && !!c.url)
    || (kind === 'domain-native' && !!c.deep_link_uri)
    || ((kind === 'prov' || kind === 'firm' || kind === 'unknown')
        && !!(c.source_file_id || c.source_id || c.artifact_id));

  // Vault "Open file" — prefer the enriched source_file_id; fall back to
  // the legacy source_id for stored history. The file UUID stays in props
  // (passed to openDocPanel) — never rendered as text.
  const openVaultFile = () => {
    const fileId = c.source_file_id ?? c.source_id ?? c.artifact_id ?? '';
    if (!fileId) return;
    openDocPanel({
      artifact_id: c.artifact_id || fileId,
      type: 'document',
      title: c.filename ?? c.title,
      content: previewText,
      format: 'markdown',
      source: 'vault',
      fileId,
      highlightText: previewText || undefined,
    } as SelectedDocument);
  };

  return (
    // Backdrop click → close. The panel itself stops propagation.
    <div
      className="fixed inset-0 z-40"
      onClick={onClose}
      aria-hidden
    >
      <aside
        className="fixed right-0 top-[52px] bottom-0 w-full sm:w-[480px] flex flex-col bg-popover border-l border-border shadow-xl animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={headerLabel}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <HeaderIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground">
              {headerLabel}
            </span>
            {c.marker && (
              <span className="text-[10px] font-mono text-muted-foreground/70 px-1.5 py-0.5 bg-muted rounded">
                {c.marker}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded transition-colors hover:bg-muted text-muted-foreground hover:text-foreground"
            aria-label="Close source panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body — type-aware sections. The shape across all kinds is:
              ┌─────────────────────────────────┐
              │  Heading (filename / title)     │
              │  Subheader meta (section · page │
              │    / domain · date / subtype)   │
              │  ── divider ──                  │
              │  Preview blockquote             │
              └─────────────────────────────────┘
            The footer below carries the kind-specific CTA. */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* PROV — vault file */}
          {kind === 'prov' && (
            <>
              <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground break-words">
                {c.filename || c.title || 'Vault file'}
              </h3>
              {(c.section_path || (c.page != null && c.page > 0)) && (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                  {c.section_path && <span>{c.section_path}</span>}
                  {c.section_path && c.page != null && c.page > 0 && <span> · </span>}
                  {c.page != null && c.page > 0 && <span>p. {c.page}</span>}
                </p>
              )}
            </>
          )}

          {/* WEB — article + domain + date + trust badge */}
          {kind === 'web' && (
            <>
              <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground break-words">
                {c.title || c.domain || c.url || 'Web source'}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                {c.domain && <span>{c.domain}</span>}
                {c.published_at && (
                  <span>· {c.published_at.slice(0, 10)}</span>
                )}
                {c.trust_tier != null && TRUST_TIER_BADGE[c.trust_tier] && (
                  <span
                    className={`text-[9px] font-medium tracking-[-0.07em] px-1.5 py-0.5 ${
                      TRUST_TIER_BADGE[c.trust_tier].className
                    }`}
                  >
                    {TRUST_TIER_BADGE[c.trust_tier].label}
                  </span>
                )}
              </div>
            </>
          )}

          {/* FACT — structured fact + subtype */}
          {kind === 'fact' && (
            <>
              <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground">
                Structured fact
              </h3>
              {factSubtype && (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                  {factSubtype}
                </p>
              )}
            </>
          )}

          {/* FIRM — prior-work artifact + matter */}
          {kind === 'firm' && (
            <>
              <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground break-words">
                {c.title || 'Firm prior work'}
              </h3>
              {c.matter_or_topic && (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                  {c.matter_or_topic}
                </p>
              )}
            </>
          )}

          {/* CONSULTATION — sub-question + handoff */}
          {kind === 'consultation' && (
            <>
              <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground break-words">
                {c.title || 'Specialist consultation'}
              </h3>
              <div className="space-y-1.5 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                {c.sub_question && (
                  <p className="italic">&ldquo;{c.sub_question}&rdquo;</p>
                )}
                {(c.from_agent || c.to_agent_name || c.to_agent) && (
                  <p>
                    {c.from_agent ?? 'Calling agent'} → {c.to_agent_name ?? c.to_agent ?? 'Specialist'}
                  </p>
                )}
                {c.duration_ms != null && (
                  <p>{(c.duration_ms / 1000).toFixed(1)}s</p>
                )}
              </div>
            </>
          )}

          {/* DOMAIN-NATIVE — CapIQ / Westlaw / CoStar */}
          {kind === 'domain-native' && (
            <>
              <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground break-words">
                {c.title || (c.connector ?? 'Data source')}
              </h3>
              {c.query && (
                <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                  Query: <span className="font-mono">{c.query}</span>
                </p>
              )}
            </>
          )}

          {/* UNKNOWN — generic fallback */}
          {kind === 'unknown' && c.title && (
            <h3 className="text-sm font-medium tracking-[-0.07em] text-foreground break-words">
              {c.title}
            </h3>
          )}

          {/* Preview — universal blockquote. Borrows the reasoning-disclosure
              left-rule pattern (border-l border-border/40 + italic muted text)
              so the panel sits in the same visual family as the rest of the
              Sessions surface. */}
          {previewText && (
            <blockquote className="mt-3 pl-3 border-l border-border/60 text-sm font-normal tracking-[-0.07em] text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {previewText}
            </blockquote>
          )}
        </div>

        {/* Footer — kind-specific CTA. The button style mirrors approval-card's
            primary action so all "open external" affordances feel consistent.
            Suppressed entirely when there's no external target (FACT,
            CONSULTATION, or a PROV citation that arrived without a file id)
            so an empty bordered strip never renders. */}
        {showFooter && (
        <div className="px-4 py-3 border-t border-border flex-shrink-0">
          {kind === 'web' && c.url && (
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="w-3 h-3" />
              Open in new tab
            </a>
          )}
          {kind === 'domain-native' && c.deep_link_uri && (
            <a
              href={c.deep_link_uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="w-3 h-3" />
              Open in {c.connector ?? 'provider'}
            </a>
          )}
          {(kind === 'prov' || kind === 'firm' || kind === 'unknown') && (c.source_file_id || c.source_id || c.artifact_id) && (
            <button
              onClick={openVaultFile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              <Eye className="w-3 h-3" />
              {kind === 'firm' ? 'Open artifact' : 'Open file'}
            </button>
          )}
          {/* FACT and CONSULTATION have no external target — the panel body
              IS the source surface. No footer button rendered. */}
        </div>
        )}
      </aside>
    </div>
  );
};

export default CitationPanel;
