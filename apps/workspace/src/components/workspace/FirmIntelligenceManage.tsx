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
import { Loader2 } from 'lucide-react';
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
      <div className="h-full overflow-y-auto overscroll-none bg-background">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8">
          <div className="border border-border bg-card p-8 text-center">
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
              Firm-knowledge governance is admin-only.
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Ask a workspace admin or owner to manage what&apos;s indexed and how it&apos;s retained.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-10">
        {/* ---------------------------------------------------------------- */}
        {/* SETTINGS — the policy controls.                                  */}
        {/* ---------------------------------------------------------------- */}
        <section>
          <h3 className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground/70 mb-3">
            Policy
          </h3>
          {!settings ? (
            <div className="flex items-center gap-2 text-muted-foreground py-6">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm font-normal tracking-[-0.025em]">Loading settings...</span>
            </div>
          ) : (
            <div className="border bg-card border-border p-6 max-w-2xl">
              {/* Auto-index — read-only resolved state + reason. */}
              <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-border">
                <div className="min-w-0">
                  <div className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    Auto-index new work
                  </div>
                  <div className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
                    {autoIndexExplanation(settings)}
                  </div>
                </div>
                <span
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 text-xs px-2 py-0.5 font-normal tracking-[-0.025em] ${
                    settings.auto_index ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      settings.auto_index ? 'bg-background' : 'bg-foreground/40'
                    }`}
                  />
                  {settings.auto_index ? 'On' : 'Off'}
                </span>
              </div>

              {/* Retention. */}
              <div className="flex items-center justify-between gap-4 mb-4">
                <label
                  htmlFor="fk-retention"
                  className="text-sm font-normal tracking-[-0.025em] text-foreground"
                >
                  Retention (days)
                </label>
                <input
                  id="fk-retention"
                  type="number"
                  min={1}
                  value={retentionDraft}
                  onChange={(e) => setRetentionDraft(e.target.value)}
                  className="w-40 px-2 py-1.5 border border-border bg-muted text-sm font-normal tracking-[-0.025em] text-foreground focus:outline-none focus:ring-0"
                />
              </div>

              {/* Discoverability. */}
              <div className="flex items-center justify-between gap-4 mb-5">
                <label
                  htmlFor="fk-discoverable"
                  className="text-sm font-normal tracking-[-0.025em] text-foreground"
                >
                  Discoverable by
                </label>
                <select
                  id="fk-discoverable"
                  value={discoverableDraft}
                  onChange={(e) => setDiscoverableDraft(e.target.value)}
                  className="w-56 px-2 py-1.5 border border-border bg-muted text-sm font-normal tracking-[-0.025em] text-foreground focus:outline-none focus:ring-0"
                >
                  {DISCOVERABILITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={saveSettings}
                  disabled={!settingsDirty || savingSettings}
                  className="ui-control-copy px-4 py-2    bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity"
                >
                  {savingSettings ? 'Saving...' : 'Save changes'}
                </button>
                {savedFlash && (
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    Saved.
                  </span>
                )}
              </div>
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* CORPUS — what's actually indexed.                                */}
        {/* ---------------------------------------------------------------- */}
        <section>
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="text-xs font-normal uppercase tracking-[-0.025em] text-muted-foreground/70">
              Firm Intelligence sources
            </h3>
            {corpus && (
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                {corpus.total.toLocaleString()} source sections available
              </span>
            )}
          </div>

          {/* Class filter chips. */}
          {corpus && Object.keys(corpusClassCounts).length > 0 && (
            <div className="mb-2">
              <div className="text-caption text-muted-foreground/70 mb-1.5 font-normal tracking-[-0.025em]">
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
            <div className="mb-5">
              <div className="text-caption text-muted-foreground/70 mb-1.5 font-normal tracking-[-0.025em]">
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
            <div className="flex items-center gap-2 text-muted-foreground py-10 justify-center">
              <Loader2 className="w-4 h-4 animate-spin" />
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
                <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground/70 mt-3">
                  Showing the first {corpusItems.length} documents for this filter. Narrow with the
                  chips above to see more.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
              {classFilter || provenanceFilter
                ? 'No documents match this filter.'
                : 'No Firm Intelligence sources yet. Approved prior work and completed Deal records will appear here.'}
            </p>
          )}
        </section>
      </div>
    </div>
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
      className={`ui-control-copy px-3 py-1    border rounded-none transition-colors ${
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
    <div className="flex items-center gap-3 p-3 border bg-card border-border">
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
      <span className="flex-shrink-0 inline-flex items-center gap-1.5 text-xs px-2 py-0.5 font-normal tracking-[-0.025em] bg-muted text-muted-foreground">
        <span className="w-1.5 h-1.5 rounded-full bg-foreground/40" />
        {classLabel(doc.firm_knowledge_class || '(unset)')}
      </span>
      <span className="flex-shrink-0 hidden sm:inline text-xs font-normal tracking-[-0.025em] text-muted-foreground/60">
        {provenanceLabel(doc.provenance_source || '(unset)')}
      </span>
      {(doc.chunk_count ?? 0) > 1 && (
        <span className="flex-shrink-0 text-xs font-normal tracking-[-0.025em] text-muted-foreground/60">
          {doc.chunk_count ?? 0} source sections
        </span>
      )}
    </div>
  );
}

export default FirmIntelligenceManage;
