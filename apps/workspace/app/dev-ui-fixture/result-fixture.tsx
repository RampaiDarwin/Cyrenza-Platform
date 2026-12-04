'use client';

import { useEffect, useMemo, useState } from 'react';
import DocPanel from '@/components/workspace/DocPanel';
import { DocumentRenderer } from '@/components/workspace/DocumentRenderer';
import { TabularWorkspace } from '@/components/workspace/TabularWorkspace';
import { Prose } from '@/components/ui/chat/message-item/Prose';
import type { TabularGrid, TabularSummary } from '@/lib/api/tabular';
import type { CitationReference } from '@/lib/streaming/types';
import { useUIStore } from '@/stores/ui/uiStore';

const table = {
  id: 'fixture-table', title: 'Controlled lender comparison',
  subject_label: 'Proposal', row_subject_type: 'proposal', deal_id: null,
} as TabularSummary;
const SCENARIOS = ['sourced', 'revised', 'stale', 'missing', 'failed', 'interrupted', 'revoked'] as const;
type Scenario = typeof SCENARIOS[number];

export function ControlledResultFixture() {
  const [scenario, setScenario] = useState<Scenario>('sourced');
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('scenario');
    if (SCENARIOS.some(value => value === requested)) setScenario(requested as Scenario);
  }, []);
  const chooseScenario = (value: Scenario) => {
    window.history.replaceState(null, '', `?scenario=${value}`);
    setScenario(value);
  };
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [documentOpen, setDocumentOpen] = useState(false);
  const docOpen = useUIStore(s => s.workspaceUI.showDocPanel);
  const setDocOpen = useUIStore(s => s.setShowDocPanel);
  const openDocPanel = useUIStore(s => s.openDocPanel);
  const evidence = scenario === 'revised' ? '8.8%' : '8.2%';
  const citation: CitationReference = {
    marker: '[1]', source_id: 'fixture-source', title: 'Controlled term sheet.txt', source_type: 'document',
    location: { text_excerpt: `Debt yield: ${evidence}` },
  };
  const document = useMemo(() => new Blob([`# Controlled result document\n\nHarbor debt yield: ${evidence}.\n\nThis is a synthetic UI fixture.`], { type: 'text/markdown' }), [evidence]);
  const grid = useMemo(() => ({
    tabular: table,
    total_rows: 2, offset: 0, limit: 100,
    columns: [{ id: 'yield', label: 'Debt yield', data_type: 'percent', format_config: {} },
      { id: 'basis', label: 'Evidence', data_type: 'text', format_config: {} }],
    rows: [{ id: 'harbor', label: 'Harbor' }, { id: 'meridian', label: 'Meridian' }],
    cells: [
      { id: 'yield-harbor', row_id: 'harbor', column_id: 'yield',
        display_value: scenario === 'revised' ? '8.8%' : scenario === 'missing' ? null : '8.2%',
        value: scenario === 'missing' ? null : scenario === 'revised' ? 0.088 : 0.082,
        result_kind: 'calculation', execution_status: scenario === 'failed' ? 'failed' : 'completed',
        is_stale: scenario === 'stale', revision_number: scenario === 'revised' ? 2 : 1,
        basis: 'Debt yield is net operating income divided by the proposed loan amount.',
        sources: [{ id: 'fixture-citation', source_id: 'fixture-source', label: 'Term sheet',
          filename: 'Controlled term sheet.txt', vault_file_id: 'fixture-source',
          vault_file_version: null, page_number: null, sheet_name: null, cell_range: null,
          table_name: null, quoted_text: scenario === 'revised' ? 'Debt yield: 8.8%' : 'Debt yield: 8.2%' }],
      },
      { id: 'basis-harbor', row_id: 'harbor', column_id: 'basis', value: 'Term sheet', display_value: 'Term sheet',
        result_kind: 'value', execution_status: 'completed', is_stale: false, revision_number: 1,
        sources: [{ id: 'fixture-sheet-citation', source_id: 'fixture-sheet', label: 'Workbook',
          filename: 'Controlled workbook.xlsx', vault_file_id: 'fixture-sheet', vault_file_version: null,
          page_number: null, sheet_name: 'Terms', cell_range: 'B2', table_name: null, quoted_text: 'Net operating income 2.5m' }] },
      { id: 'yield-meridian', row_id: 'meridian', column_id: 'yield', value: 0.075, display_value: '7.5%',
        result_kind: 'calculation', execution_status: 'completed', is_stale: false, revision_number: 1,
        basis: 'Based on the supplied proposal.', sources: [{ id: 'fixture-pdf-citation', source_id: 'fixture-pdf', label: 'Proposal',
          filename: 'Controlled proposal.pdf', vault_file_id: 'fixture-pdf', vault_file_version: null,
          page_number: 2, sheet_name: null, cell_range: null, table_name: null, quoted_text: 'Debt yield 7.5%' }] },
    ],
  }) as unknown as TabularGrid, [scenario]);

  return <main className="flex h-screen flex-col bg-background text-foreground">
    <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 text-sm">
      <strong>Controlled UI fixture</strong>
      <span className="text-muted-foreground">Synthetic values. No account or backend data.</span>
      {SCENARIOS.map(value =>
        <button type="button" key={value} onClick={() => chooseScenario(value)}
          aria-pressed={scenario === value} className="rounded border border-border px-2 py-1 aria-pressed:bg-muted">{value}</button>)}
    </div>
    <div className="flex min-h-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <section aria-label="Controlled Assistant response" className="border-b border-border px-4 py-3 text-sm">
          <p className="mb-1 text-xs text-muted-foreground">Assistant · fixture response</p>
          <Prose proseContent={`The supplied term sheet supports a debt yield of **${evidence}** [1]. Review the table and its sources before relying on the result.`}
            isLive={false} citationMap={new Map([['[1]', citation]])}
            onCitationClick={() => openDocPanel({ artifact_id: 'fixture-source', fileId: 'fixture-source', source: 'vault',
              title: 'Controlled term sheet.txt', type: 'SOURCE', content: '', format: '', view: 'preview',
              sourceTableId: 'fixture-table', sourceLocation: { quote: `Debt yield: ${evidence}` } })} />
          <button type="button" className="mt-2 text-xs underline" onClick={() => setDocumentOpen(true)}>Open controlled result document</button>
        </section>
        <div className="min-h-0 flex-1"><TabularWorkspace tabularId="fixture-table" controlledFixture={{ table, grid, state: scenario === 'interrupted' || scenario === 'revoked' ? scenario : 'ready' }}
          onAssistantOpen={() => setAssistantOpen(true)} /></div>
      </div>
      {assistantOpen && <aside aria-label="Controlled Assistant fixture" className="w-80 border-l border-border p-4 text-sm">
        <div className="flex justify-between"><strong>Assistant</strong><button onClick={() => setAssistantOpen(false)}>Close</button></div>
        <p className="mt-4 text-muted-foreground">The selected cell stays in the same table context. This fixture does not send instructions.</p>
        <textarea aria-label="Fixture follow-up" className="mt-4 w-full rounded border border-border p-2" placeholder="Ask about this result…" />
      </aside>}
      {documentOpen && <section role="dialog" aria-label="Controlled result document" className="w-96 overflow-auto border-l border-border">
        <button type="button" className="m-3 text-xs underline" onClick={() => setDocumentOpen(false)}>Close document</button>
        <DocumentRenderer blob={document} format="markdown" title="Controlled result document" />
      </section>}
      <DocPanel isOpen={docOpen} onClose={() => setDocOpen(false)} />
    </div>
  </main>;
}
