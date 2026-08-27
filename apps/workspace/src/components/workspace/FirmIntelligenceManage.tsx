/**
 * FirmIntelligenceManage — governance and transparency over reusable firm
 * knowledge corpus (M4 Phase 2).
 *
 * The "controls" half of the moat home: SEE what is indexed (counts by
 * Phase-H class + intake provenance, a filterable document browser) and
 * TUNE the policy (auto-index, retention, discoverability). Admin/owner
 * only — non-admins receive a clear access boundary.
 *
 * Strictly reuses the existing Firm-Knowledge grammar: chips, cards
 * (border bg-card border-border), pill filters (bg-foreground when active),
 * using the existing product controls. No new visual primitives.
 */

import { useEffect, useState, useCallback } from 'react';
import { Database, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/forms/select';
import {
  firmIntelligenceApi,
  type CorpusDocument,
  type FirmIntelligenceCorpus,
  type FirmIntelligenceSettings,
} from '@/lib/api/firmIntelligence';

const CLASS_LABELS: Record<string, string> = {
  firm_generated: 'Firm-generated',
  firm_authored_legacy: 'Firm-authored (legacy)',
  firm_received: 'Received',
  external_reference: 'External reference',
  unclassified: 'Unclassified',
  '(unset)': 'Unclassified',
};

const PROVENANCE_LABELS: Record<string, string> = {
  cyrenza_artifact: 'Cyrenza work product',
  user_upload: 'Upload',
  connector_sync: 'Connector sync',
  mcp_sync: 'MCP sync',
  connector_realtime: 'Connector (realtime)',
  '(unset)': 'Unknown',
};

const DISCOVERABILITY_OPTIONS: { value: string; label: string }[] = [
  { value: 'tenant_wide', label: 'Everyone in the firm' },
  { value: 'workspace_only', label: 'This workspace only' },
  { value: 'creator_only', label: 'Only the creator' },
];

function classLabel(k: string): string {
  return CLASS_LABELS[k] ?? k;
}
function provenanceLabel(k: string): string {
  return PROVENANCE_LABELS[k] ?? k;
}

/** A plain-English explanation of the auto-index state — never the raw
 *  backend reason code (which read like "industry_default_off_..."). */
function autoIndexExplanation(s: FirmIntelligenceSettings): string {
  if (s.auto_index) {
    return 'New work product is added to firm knowledge automatically as it is produced.';
  }
  return 'New work product is not added automatically. Turn this on to build firm knowledge as your team works.';
}

function isForbidden(e: unknown): boolean {
  const err = e as { code?: string; status?: number; response?: { status?: number } };
  const code = err?.code;
  const status = err?.status ?? err?.response?.status;
  return code === 'AUTH_FORBIDDEN' || code === 'WORKSPACE_ROLE_INSUFFICIENT' || status === 403;
}

export function FirmIntelligenceManage() {
  const [adminDenied, setAdminDenied] = useState(false);

  // Settings.
  const [settings, setSettings] = useState<FirmIntelligenceSettings | null>(null);
  const [retentionDraft, setRetentionDraft] = useState('');
  const [discoverableDraft, setDiscoverableDraft] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  // Corpus.
  const [corpus, setCorpus] = useState<FirmIntelligenceCorpus | null>(null);
  const [corpusLoading, setCorpusLoading] = useState(true);
  const [classFilter, setClassFilter] = useState<string | null>(null);
  const [provenanceFilter, setProvenanceFilter] = useState<string | null>(null);
  const corpusItems = corpus?.items ?? [];
  const corpusClassCounts = corpus?.counts_by_class ?? {};
  const corpusProvenanceCounts = corpus?.counts_by_provenance ?? {};

  // Load settings once.
  useEffect(() => {
    firmIntelligenceApi
      .getSettings()
      .then((s) => {
        setSettings(s);
        setRetentionDraft(String(s.retention_days));
        setDiscoverableDraft(s.discoverable_by);
      })
      .catch((e) => {
        if (isForbidden(e)) setAdminDenied(true);
        else console.warn('[FirmIntelligenceManage] settings:', e);
      });
  }, []);

  const loadCorpus = useCallback(() => {
    setCorpusLoading(true);
    firmIntelligenceApi
      .getCorpus({
        firm_knowledge_class: classFilter ?? undefined,
        provenance_source: provenanceFilter ?? undefined,
        limit: 100,
      })
      .then(setCorpus)
      .catch((e) => {
        if (isForbidden(e)) setAdminDenied(true);
        else console.warn('[FirmIntelligenceManage] corpus:', e);
      })
      .finally(() => setCorpusLoading(false));
  }, [classFilter, provenanceFilter]);

  useEffect(() => {
    loadCorpus();
  }, [loadCorpus]);

  const saveSettings = async () => {
    if (!settings) return;
    const days = parseInt(retentionDraft, 10);
    setSavingSettings(true);
    try {
      const updated = await firmIntelligenceApi.patchSettings({
        retention_days: Number.isFinite(days) ? days : settings.retention_days,
        discoverable_by: discoverableDraft,
      });
      setSettings(updated);
      setRetentionDraft(String(updated.retention_days));
      setDiscoverableDraft(updated.discoverable_by);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2000);
    } catch (e) {
      if (isForbidden(e)) setAdminDenied(true);
      else console.warn('[FirmIntelligenceManage] save settings:', e);
    } finally {
      setSavingSettings(false);
    }
  };

  const settingsDirty =
    settings != null &&
    (retentionDraft !== String(settings.retention_days) ||
      discoverableDraft !== settings.discoverable_by);

  if (adminDenied) {
    return (
      <section className="border border-border/40 bg-card p-8 text-center">
        <p className="mb-1 text-sm font-normal tracking-[-0.025em] text-foreground">
          Knowledge governance is admin-only
        </p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
          Ask a workspace admin or owner to manage what is indexed and how it is retained.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-5 border border-border/40 bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h2 className="text-sm font-normal tracking-[-0.025em] text-foreground">Knowledge sources</h2>
          <p className="mt-1 text-xs leading-relaxed font-normal tracking-[-0.025em] text-muted-foreground">
            Control retention and access, then review the source material available to Firm Intelligence.
          </p>
        </div>
        {corpus && (
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            {corpus.total.toLocaleString()} source {corpus.total === 1 ? 'section' : 'sections'}
          </span>
        )}
      </div>

      {!settings ? (
        <div className="flex items-center gap-2 border-t border-border pt-5 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm font-normal tracking-[-0.025em]">Loading knowledge settings…</span>
        </div>
      ) : (
        <div className="grid gap-4 border-t border-border pt-5 md:grid-cols-3">
          <div className="rounded-md border border-border bg-background p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-normal tracking-[-0.025em] text-foreground">Auto-index new work</p>
                <p className="mt-1 text-xs leading-relaxed font-normal tracking-[-0.025em] text-muted-foreground">{autoIndexExplanation(settings)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-normal tracking-[-0.025em] ${settings.auto_index ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}>
                {settings.auto_index ? 'On' : 'Off'}
              </span>
            </div>
          </div>

          <label className="rounded-md border border-border bg-background p-4">
            <span className="text-sm font-normal tracking-[-0.025em] text-foreground">Retention period</span>
            <span className="mt-1 block text-xs leading-relaxed font-normal tracking-[-0.025em] text-muted-foreground">How long indexed work remains reusable.</span>
            <div className="mt-3 flex items-center overflow-hidden rounded-md border border-input bg-card focus-within:border-foreground">
              <input id="fk-retention" type="number" min={1} value={retentionDraft} onChange={(e) => setRetentionDraft(e.target.value)} className="h-9 min-w-0 flex-1 border-0 bg-transparent px-3 text-sm font-normal tracking-[-0.025em] text-foreground outline-none" />
              <span className="border-l border-border px-3 text-xs text-muted-foreground">days</span>
            </div>
          </label>

          <div className="rounded-md border border-border bg-background p-4">
            <label htmlFor="fk-discoverable" className="text-sm font-normal tracking-[-0.025em] text-foreground">Discoverability</label>
            <p className="mt-1 text-xs leading-relaxed font-normal tracking-[-0.025em] text-muted-foreground">Who can find reusable firm knowledge.</p>
            <Select value={discoverableDraft} onValueChange={setDiscoverableDraft}>
              <SelectTrigger id="fk-discoverable" className="mt-3 h-9 rounded-md border-input bg-card"><SelectValue /></SelectTrigger>
              <SelectContent>{DISCOVERABILITY_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3 md:col-span-3">
            <button type="button" onClick={() => void saveSettings()} disabled={!settingsDirty || savingSettings} className="ui-control-copy inline-flex h-9 items-center justify-center rounded-md bg-foreground px-4 text-background transition-opacity hover:opacity-90 disabled:opacity-40">
              {savingSettings ? 'Saving…' : 'Save changes'}
            </button>
            {savedFlash && <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Saved</span>}
          </div>
        </div>
      )}

      <div className="space-y-4 border-t border-border pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">Managed sources</h3>
            <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">Filter the knowledge corpus by classification or origin.</p>
          </div>
        </div>

          {/* Class filter chips. */}
          {corpus && Object.keys(corpusClassCounts).length > 0 && (
            <div>
              <div className="mb-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                By classification
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(corpusClassCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([k, n]) => (
                    <FilterChip
                      key={k}
                      label={`${classLabel(k)} · ${n}`}
                      active={classFilter === k}
                      onClick={() => setClassFilter(classFilter === k ? null : k)}
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Source filter chips. */}
          {corpus && Object.keys(corpusProvenanceCounts).length > 0 && (
            <div>
              <div className="mb-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                By source
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(corpusProvenanceCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([k, n]) => (
                    <FilterChip
                      key={k}
                      label={`${provenanceLabel(k)} · ${n}`}
                      active={provenanceFilter === k}
                      onClick={() => setProvenanceFilter(provenanceFilter === k ? null : k)}
                    />
                  ))}
              </div>
            </div>
          )}

          {/* Document list. */}
          {corpusLoading && !corpus ? (
            <div className="flex items-center justify-center gap-2 rounded-md border border-dashed border-border bg-background py-10 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm font-normal tracking-[-0.025em]">Loading Firm Intelligence…</span>
            </div>
          ) : corpus && corpusItems.length > 0 ? (
            <>
              <div className="space-y-1.5">
                {corpusItems.map((doc) => (
                  <CorpusRow key={doc.source_id} doc={doc} />
                ))}
              </div>
              {corpus.truncated && (
                <p className="mt-3 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  Showing the first {corpusItems.length} documents for this filter. Narrow with the
                  chips above to see more.
                </p>
              )}
            </>
          ) : (
            <div className="rounded-md border border-dashed border-border bg-background px-5 py-8 text-center">
              <Database className="mx-auto h-5 w-5 text-muted-foreground" />
              <p className="mt-3 text-sm font-normal tracking-[-0.025em] text-foreground">
                {classFilter || provenanceFilter ? 'No sources match this filter' : 'No knowledge sources yet'}
              </p>
              <p className="mx-auto mt-1 max-w-lg text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                {classFilter || provenanceFilter ? 'Clear a filter to review the complete corpus.' : 'Approved prior work and completed Deal records will appear here when they become reusable.'}
              </p>
            </div>
          )}
      </div>
    </section>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`ui-control-copy rounded-md border px-3 py-1 transition-colors ${
        active
          ? 'bg-foreground text-background border-foreground'
          : 'bg-card text-muted-foreground border-border hover:text-foreground'
      }`}
    >
      {label}
    </button>
  );
}

function CorpusRow({ doc }: { doc: CorpusDocument }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border bg-background p-3">
      <div className="flex-1 min-w-0">
        <div className="truncate text-sm font-normal tracking-[-0.025em] text-foreground">
          {doc.source_name || doc.source_id}
        </div>
        {doc.preview && (
          <div className="truncate text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
            {doc.preview}
          </div>
        )}
      </div>
      <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
        <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" />
        {classLabel(doc.firm_knowledge_class || '(unset)')}
      </span>
      <span className="hidden flex-shrink-0 text-xs font-normal tracking-[-0.025em] text-muted-foreground sm:inline">
        {provenanceLabel(doc.provenance_source || '(unset)')}
      </span>
      {(doc.chunk_count ?? 0) > 1 && (
        <span className="flex-shrink-0 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
          {doc.chunk_count ?? 0} source sections
        </span>
      )}
    </div>
  );
}

export default FirmIntelligenceManage;
