/**
 * Citations drawer — Phase 3 (2026-06-10), the citation viewer.
 *
 * Renders a "Citations (N)" disclosure under the artifact download card,
 * backed by `GET /v1/artifacts/{id}/provenance` (the ordered citation
 * register). Each row shows the source file (joined against the vault file
 * list), page, the quoted text, and a resolution-status chip.
 *
 * Honesty is the product: a red chip means the adversarial checker CAUGHT a
 * citation that doesn't hold up (`chunk_not_found` / `source_mismatch`) — we
 * surface it proudly rather than hiding the row.
 *
 * The register is fetched eagerly on mount so the toggle can show the real
 * count; artifacts without provenance (404 / empty) render nothing at all.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { artifactsApi, vaultApi } from '@/lib/api';
import type {
  ArtifactProvenanceEntry,
  ProvenanceResolutionStatus,
} from '@/lib/api/artifacts';

interface ArtifactCitationsDrawerProps {
  artifactId: string;
  className?: string;
  /**
   * Dev-only seam (mirrors PlanCard's `previewApprovedAt`) used by
   * `app/dev/citations/page.tsx` to render the drawer with fixture
   * entries — no provenance/vault fetches. Production callers should
   * never set these.
   */
  previewEntries?: ArtifactProvenanceEntry[];
  previewFileNames?: Record<string, string>;
}

/** Chip copy + palette per resolution status. Red = fabrication caught. */
const STATUS_CHIP: Record<
  ProvenanceResolutionStatus,
  { label: string; className: string; title: string }
> = {
  resolved: {
    label: 'verified',
    className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    title: 'Quoted text re-verified against the source document.',
  },
  validation_skipped: {
    label: 'not checked',
    className: 'bg-muted text-muted-foreground',
    title: 'Citation present; the verification pass did not run on it.',
  },
  chunk_not_found: {
    label: 'not in source',
    className: 'bg-red-500/10 text-red-700 dark:text-red-400',
    title:
      'Flagged by adversarial review — the cited passage could not be found in the source.',
  },
  source_mismatch: {
    label: 'source mismatch',
    className: 'bg-red-500/10 text-red-700 dark:text-red-400',
    title:
      'Flagged by adversarial review — the citation points at a different source than claimed.',
  },
};

const FLAGGED: ReadonlySet<ProvenanceResolutionStatus> = new Set([
  'chunk_not_found',
  'source_mismatch',
]);

/** Human labels for non-vault source types seen on the wire. */
const SOURCE_TYPE_LABELS: Record<string, string> = {
  firm_prior: 'Firm prior work',
  web: 'Web source',
  fact: 'Structured fact',
  consult: 'Specialist consultation',
  encyclopedia: 'Encyclopedia',
};

/** Fallback prettifier — `some_source_type` → "Some source type". */
function humanizeSourceType(raw: string): string {
  const words = raw.replace(/[_-]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function StatusChip({ status }: { status: ProvenanceResolutionStatus }) {
  const chip = STATUS_CHIP[status] ?? STATUS_CHIP.validation_skipped;
  return (
    <span
      title={chip.title}
      className={cn(
        'flex-shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium tracking-[-0.04em] leading-none',
        chip.className,
      )}
    >
      {chip.label}
    </span>
  );
}

export const ArtifactCitationsDrawer: React.FC<ArtifactCitationsDrawerProps> = ({
  artifactId,
  className,
  previewEntries,
  previewFileNames,
}) => {
  const [entries, setEntries] = useState<ArtifactProvenanceEntry[] | null>(
    previewEntries ?? null,
  );
  const [fileNames, setFileNames] = useState<Record<string, string>>(
    previewFileNames ?? {},
  );
  const [isOpen, setIsOpen] = useState(false);

  // Fetch the citation register eagerly so the toggle shows the real count.
  // Pre-provenance artifacts 404 here — that's the signal to render nothing.
  useEffect(() => {
    if (previewEntries) return; // dev preview — no fetches
    let cancelled = false;
    artifactsApi
      .getProvenance(artifactId)
      .then((rows) => {
        if (cancelled) return;
        const ordered = [...rows].sort((a, b) => a.ordinal - b.ordinal);
        setEntries(ordered);
      })
      .catch(() => {
        if (!cancelled) setEntries([]);
      });
    return () => {
      cancelled = true;
    };
  }, [artifactId, previewEntries]);

  // Join source_file_id → vault file name once we know the register references
  // vault files. Name resolution failing is fine — rows fall back to file ids.
  const vaultFileIds = useMemo(
    () =>
      new Set(
        (entries ?? [])
          .filter((e) => e.source_type === 'vault' && e.source_file_id)
          .map((e) => e.source_file_id as string),
      ),
    [entries],
  );

  useEffect(() => {
    if (previewEntries) return; // dev preview — no fetches
    if (vaultFileIds.size === 0) return;
    let cancelled = false;
    vaultApi
      .listFiles(undefined, { limit: 200 })
      .then((res) => {
        if (cancelled) return;
        const map: Record<string, string> = {};
        for (const f of res.items) {
          if (vaultFileIds.has(f.id)) map[f.id] = f.name;
        }
        setFileNames(map);
      })
      .catch(() => {
        // Names are a nicety; the drawer still works on raw ids.
      });
    return () => {
      cancelled = true;
    };
  }, [vaultFileIds, previewEntries]);

  if (!entries || entries.length === 0) return null;

  const flaggedCount = entries.filter((e) => FLAGGED.has(e.resolution_status)).length;

  const sourceLabel = (entry: ArtifactProvenanceEntry): string => {
    if (entry.source_file_id && fileNames[entry.source_file_id]) {
      return fileNames[entry.source_file_id];
    }
    if (entry.source_type && entry.source_type !== 'vault') {
      return SOURCE_TYPE_LABELS[entry.source_type] ?? humanizeSourceType(entry.source_type);
    }
    if (entry.source_file_id) return `File ${entry.source_file_id.slice(0, 8)}…`;
    return 'Unknown source';
  };

  return (
    <div className={cn('border-t border-border', className)}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((v) => !v);
        }}
        aria-expanded={isOpen}
        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors"
      >
        <BookMarked className="w-3.5 h-3.5 flex-shrink-0" />
        <span>
          Citations ({entries.length})
          {flaggedCount > 0 && (
            <span className="text-red-600 dark:text-red-400">
              {' '}
              · {flaggedCount} flagged
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 ml-auto flex-shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <div className="max-h-72 overflow-y-auto border-t border-border/60 divide-y divide-border/60">
          {entries.map((entry, i) => (
            <div key={entry.marker_id || i} className="px-3 py-2 flex items-start gap-2">
              <span className="text-[10px] font-normal tracking-[-0.04em] text-muted-foreground/70 w-5 text-right flex-shrink-0 pt-0.5">
                {i + 1}.
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs font-normal tracking-[-0.025em] text-foreground truncate">
                    {sourceLabel(entry)}
                  </span>
                  {entry.page != null && (
                    <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground flex-shrink-0">
                      p. {entry.page}
                    </span>
                  )}
                  <span className="ml-auto flex-shrink-0">
                    <StatusChip status={entry.resolution_status} />
                  </span>
                </div>
                {entry.quoted_text && (
                  <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                    &ldquo;{entry.quoted_text}&rdquo;
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
