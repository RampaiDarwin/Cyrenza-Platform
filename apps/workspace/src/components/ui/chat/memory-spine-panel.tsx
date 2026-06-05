/**
 * MemorySpinePanel (M3.4)
 *
 * Ambient, collapsible "Memory used" card shown beneath a completed
 * assistant message. It surfaces what the four memory-spine layers —
 * firm knowledge / your profile / learned lessons / this conversation —
 * actually recalled for that turn, grouped by layer.
 *
 * Reads the persisted `context_manifest` (cyrenza.pipeline.context.
 * build_context_manifest); carries no file_ids, so it's purely a
 * "what I drew on" lens, not a click-through surface. Mirrors
 * ProvenanceDetailsPanel's inline expand-in-place pattern + brand grammar
 * exactly (no new visual primitives).
 */

import React, { useState } from 'react';
import {
  Brain,
  ChevronDown,
  Building2,
  User,
  GraduationCap,
  MessagesSquare,
} from 'lucide-react';
import type {
  ContextManifest,
  ContextManifestItem,
  MemoryLayer,
} from '@/stores/chat/types';

interface MemorySpinePanelProps {
  manifest?: ContextManifest | null;
}

// Stable render order + per-layer label/icon. Mirrors the backend
// MEMORY_LAYER_ORDER (firm → individual → agent_learned → conversation).
const LAYER_ORDER: MemoryLayer[] = [
  'firm',
  'individual',
  'agent_learned',
  'conversation',
];

const LAYER_META: Record<
  MemoryLayer,
  { label: string; short: string; icon: React.ComponentType<{ className?: string }> }
> = {
  firm: { label: 'Firm knowledge', short: 'firm', icon: Building2 },
  individual: { label: 'Your profile', short: 'profile', icon: User },
  agent_learned: { label: 'Learned lessons', short: 'lessons', icon: GraduationCap },
  conversation: { label: 'This conversation', short: 'conversation', icon: MessagesSquare },
};

export const MemorySpinePanel: React.FC<MemorySpinePanelProps> = ({ manifest }) => {
  const [expanded, setExpanded] = useState(false);

  const items = manifest?.items ?? [];
  if (!manifest || items.length === 0) {
    return null;
  }

  // Group items by layer, preserving the backend's relevance ordering.
  const byLayer = new Map<MemoryLayer, ContextManifestItem[]>();
  for (const item of items) {
    const list = byLayer.get(item.layer) ?? [];
    list.push(item);
    byLayer.set(item.layer, list);
  }

  // Compact collapsed summary: "4 firm · 1 profile · 2 lessons" — only
  // non-empty layers, in canonical order.
  const summaryParts = LAYER_ORDER.filter((l) => (manifest.by_layer?.[l] ?? 0) > 0).map(
    (l) => `${manifest.by_layer[l]} ${LAYER_META[l].short}`,
  );

  return (
    <div className="border border-border bg-background/50 rounded-lg p-3 space-y-2">
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full hover:text-foreground transition-colors text-muted-foreground"
        aria-expanded={expanded}
      >
        <Brain className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="text-xs font-normal tracking-[-0.07em]">Memory used</span>
        <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground/70 truncate">
          {summaryParts.join(' · ')}
        </span>
        <ChevronDown
          className={`w-3 h-3 ml-auto flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Expanded — one group per non-empty layer */}
      {expanded && (
        <div className="pl-5 space-y-2.5 pt-1 border-t border-border/30">
          {LAYER_ORDER.filter((l) => (byLayer.get(l)?.length ?? 0) > 0).map((layer) => {
            const LayerIcon = LAYER_META[layer].icon;
            const layerItems = byLayer.get(layer) ?? [];
            return (
              <div key={layer} className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
                  <LayerIcon className="w-3 h-3" />
                  <span>{LAYER_META[layer].label}</span>
                  <span className="text-muted-foreground/60">({layerItems.length})</span>
                </div>
                <div className="space-y-0.5">
                  {groupByLabel(layerItems).map(({ label, count }) => (
                    <div
                      key={`${layer}-${label}`}
                      className="flex items-baseline gap-1.5 text-xs font-normal tracking-[-0.07em] text-foreground/90"
                    >
                      <span className="truncate">{label}</span>
                      {count > 1 && (
                        <span className="flex-shrink-0 text-muted-foreground/60">×{count}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {/* Degraded notice — mirror the subtle, single-line treatment used
              elsewhere for context-limit notices. */}
          {manifest.degraded_reason && (
            <div className="text-[10px] font-normal tracking-[-0.07em] text-amber-600 dark:text-amber-400">
              Context was reduced this turn ({humanizeDegraded(manifest.degraded_reason)}).
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Human-readable label for one recalled item. Memory fragments carry an
// internal "memory:<kind>" source_name (the kind, not the content — the
// manifest deliberately omits content), so humanize those into "Remembered
// <kind>". Everything else uses its source_name (filenames, workspace names,
// conversation titles all read cleanly), falling back to a humanized type.
function displayLabel(item: ContextManifestItem): string {
  const name = (item.source_name || '').trim();
  if (/^memory:/i.test(name)) {
    const kind = name.split(':')[1]?.replace(/_/g, ' ').trim();
    return kind ? `Remembered ${kind}` : 'Remembered detail';
  }
  if (name) return name;
  return humanizeFragmentType(item.fragment_type);
}

// Collapse identical labels within a layer into one row with a count, so a
// 5-chunk file reads "Q3.pdf ×5" and ten remembered decisions read
// "Remembered decision ×10" instead of flooding the panel. Preserves the
// backend's relevance ordering (first occurrence wins).
function groupByLabel(items: ContextManifestItem[]): { label: string; count: number }[] {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const item of items) {
    const label = displayLabel(item);
    if (!counts.has(label)) order.push(label);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return order.map((label) => ({ label, count: counts.get(label) ?? 1 }));
}

// Fallback label when a recalled fragment carries no human-readable name
// (e.g. identity / workspace fragments). Keeps the row meaningful.
function humanizeFragmentType(t: string): string {
  switch (t) {
    case 'source':
      return 'Knowledge chunk';
    case 'vault':
      return 'Attached file';
    case 'artifact':
      return 'Prior artifact';
    case 'inline':
      return 'Inline attachment';
    case 'user_profile':
      return 'Your profile';
    case 'memory':
      return 'Remembered detail';
    case 'lesson':
      return 'Firm lesson';
    case 'identity':
      return 'Your account';
    case 'workspace':
      return 'Workspace context';
    case 'conversation':
      return 'Earlier in this chat';
    default:
      return t.replace(/_/g, ' ');
  }
}

function humanizeDegraded(reason: string): string {
  switch (reason) {
    case 'pii_redacted':
      return 'sensitive items redacted';
    case 'budget_exhausted':
      return 'token budget reached';
    case 'vault_rag_timeout':
      return 'a source timed out';
    default:
      return reason.replace(/_/g, ' ');
  }
}

export default MemorySpinePanel;
