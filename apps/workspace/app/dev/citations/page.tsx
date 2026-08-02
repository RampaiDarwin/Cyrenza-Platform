'use client';

/**
 * Dev-only preview route for the artifact citations drawer (P2, Phase 3).
 * Renders the drawer in isolation with fixture provenance entries so we can
 * iterate on all four resolution-status chips — including the red
 * "fabrication caught" states — without needing an artifact whose register
 * actually contains them.
 *
 * Hit this at: http://localhost:3001/dev/citations
 *
 * Mirrors the PlanCard dev seam (`app/dev/plancard/page.tsx`). The fixture
 * mirrors the live catch from backend testing (2026-06-11): the validator
 * caught the model citing a "borrower-stated" DSCR that exists in no source
 * document — that's the `chunk_not_found` red chip.
 */

import { ArtifactCitationsDrawer } from '@/components/ui/chat/artifact-citations-drawer';
import type { ArtifactProvenanceEntry } from '@/lib/api/artifacts';

const FIXTURE_ENTRIES: ArtifactProvenanceEntry[] = [
  {
    marker_id: 'fx-resolved-1',
    ordinal: 0,
    source_type: 'vault',
    chunk_id: 'chunk-001',
    source_file_id: 'file-rent-roll',
    page: 2,
    line_range: null,
    quoted_text:
      'Base rent for Suite 210 is R29.00/SF with 8% annual escalations through January 2029.',
    resolution_status: 'resolved',
  },
  {
    marker_id: 'fx-resolved-2',
    ordinal: 1,
    source_type: 'vault',
    chunk_id: 'chunk-014',
    source_file_id: 'file-op-statement',
    page: 7,
    line_range: null,
    quoted_text:
      'Trailing-twelve-month operating expenses of R4,118,000 including the special levy accrual.',
    resolution_status: 'resolved',
  },
  {
    marker_id: 'fx-fabricated',
    ordinal: 2,
    source_type: 'vault',
    chunk_id: null,
    source_file_id: 'file-op-statement',
    page: 4,
    line_range: null,
    quoted_text: 'Borrower-stated DSCR of 1.42x per the sponsor cover letter.',
    resolution_status: 'chunk_not_found',
  },
  {
    marker_id: 'fx-mismatch',
    ordinal: 3,
    source_type: 'vault',
    chunk_id: 'chunk-090',
    source_file_id: 'file-rent-roll',
    page: 11,
    line_range: null,
    quoted_text: 'Anchor tenant renewal option exercised at market rate.',
    resolution_status: 'source_mismatch',
  },
  {
    marker_id: 'fx-skipped',
    ordinal: 4,
    source_type: 'firm_prior',
    chunk_id: 'chunk-firm-3',
    source_file_id: 'leverage-policy',
    page: null,
    line_range: null,
    quoted_text: '',
    resolution_status: 'validation_skipped',
  },
];

const FIXTURE_FILE_NAMES: Record<string, string> = {
  'file-rent-roll': 'atlantic-quarter-rent-roll.csv',
  'file-op-statement': '03_Operating_Statement_T12.pdf',
};

export default function CitationsDrawerPreviewPage() {
  return (
    <div className="min-h-screen bg-background p-10">
      <div className="max-w-xl mx-auto space-y-6">
        <div>
          <h1 className="text-lg font-normal tracking-[-0.025em] text-foreground">
            Citations drawer — fixture preview
          </h1>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            All four resolution states. The red chips are the product: a
            fabricated citation, caught and shown.
          </p>
        </div>

        {/* Minimal stand-in for the artifact card so the drawer sits in its
            real visual context (border + muted band). */}
        <div className="border border-border bg-muted/30">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <span className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
              Atlantic Quarter — Senior Secured Term Loan Credit Memo
            </span>
            <span className="ml-auto text-xs font-normal tracking-[-0.025em] text-muted-foreground flex-shrink-0">
              Word Document · 54.1 KB
            </span>
          </div>
          <ArtifactCitationsDrawer
            artifactId="fixture-artifact"
            previewEntries={FIXTURE_ENTRIES}
            previewFileNames={FIXTURE_FILE_NAMES}
          />
        </div>
      </div>
    </div>
  );
}
