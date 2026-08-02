/**
 * TemplateOverridesSection (v4 April 2026 — Phase 7 Stage 4)
 *
 * Admin-only UI for per-tenant document customisation. Two panels:
 *
 *   1. House Style (top) — global drafting conventions that apply to every
 *      generated document: section label aliases, boilerplate disclaimers,
 *      drafting conventions, preferred heading depth and voice.
 *
 *   2. Per-type Overrides — the list of 115 artifact types (from Phase 7
 *      Stage 7), each individually overridable. Admins can disable a type,
 *      replace/append sections, set per-type guidance, pick a citation
 *      convention, and add a boilerplate disclaimer.
 *
 * Typed for the April 2026 backend contract in lib/api/admin.ts.
 */

'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Loader2,
  Plus,
  Trash2,
  Search,
  ChevronDown,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useArtifactTypes,
  useTemplateOverrides,
  useUpsertTemplateOverride,
  useRemoveTemplateOverride,
  useHouseStyle,
  useUpdateHouseStyle,
} from '@/hooks/useAdmin';
import type {
  CitationConvention,
  HouseStyle,
  HouseStyleVoice,
  TemplateOverride,
  TemplateSection,
} from '@/lib/api/admin';
import type { ArtifactTypeDescriptor } from '@/lib/api/artifacts';

// =============================================================================
// CONSTANTS
// =============================================================================

const CITATION_OPTIONS: { value: CitationConvention; label: string }[] = [
  { value: 'bluebook', label: 'Bluebook' },
  { value: 'oscola', label: 'OSCOLA' },
  { value: 'aglc', label: 'AGLC' },
  { value: 'apa', label: 'APA' },
  { value: 'chicago', label: 'Chicago' },
  { value: 'firm_custom', label: 'Firm custom' },
];

const VOICE_OPTIONS: { value: HouseStyleVoice; label: string }[] = [
  { value: 'first_person_plural', label: 'First person plural ("we")' },
  { value: 'third_person', label: 'Third person' },
  { value: 'formal', label: 'Formal' },
  { value: 'active', label: 'Active' },
];

const INDUSTRY_LABELS: Record<string, string> = {
  legal: 'Legal',
  finance: 'Finance',
  insurance: 'Insurance',
  cre: 'CRE',
  residential_re: 'Residential RE',
  consulting: 'Consulting',
  marketing: 'Marketing',
  business_ops: 'Business Ops',
};

// =============================================================================
// HOUSE STYLE PANEL
// =============================================================================

function HouseStylePanel() {
  const { data: current, isLoading } = useHouseStyle();
  const update = useUpdateHouseStyle();

  const [draft, setDraft] = useState<HouseStyle | null>(null);

  // Initialize draft once when the data first loads.
  const activeDraft = draft ?? current ?? {};

  const setField = <K extends keyof HouseStyle>(key: K, value: HouseStyle[K]) => {
    setDraft({ ...activeDraft, [key]: value });
  };

  const aliasEntries = Object.entries(activeDraft.section_label_aliases ?? {});
  const disclaimerEntries = Object.entries(activeDraft.boilerplate_disclaimers ?? {});

  const addAlias = () => {
    const aliases = { ...(activeDraft.section_label_aliases ?? {}) };
    aliases[''] = '';
    setField('section_label_aliases', aliases);
  };

  const updateAlias = (oldKey: string, newKey: string, value: string) => {
    const aliases = { ...(activeDraft.section_label_aliases ?? {}) };
    if (oldKey !== newKey) delete aliases[oldKey];
    aliases[newKey] = value;
    setField('section_label_aliases', aliases);
  };

  const removeAlias = (key: string) => {
    const aliases = { ...(activeDraft.section_label_aliases ?? {}) };
    delete aliases[key];
    setField('section_label_aliases', aliases);
  };

  const addDisclaimer = () => {
    const discl = { ...(activeDraft.boilerplate_disclaimers ?? {}) };
    discl[''] = '';
    setField('boilerplate_disclaimers', discl);
  };

  const updateDisclaimer = (oldKey: string, newKey: string, value: string) => {
    const discl = { ...(activeDraft.boilerplate_disclaimers ?? {}) };
    if (oldKey !== newKey) delete discl[oldKey];
    discl[newKey] = value;
    setField('boilerplate_disclaimers', discl);
  };

  const removeDisclaimer = (key: string) => {
    const discl = { ...(activeDraft.boilerplate_disclaimers ?? {}) };
    delete discl[key];
    setField('boilerplate_disclaimers', discl);
  };

  const hasDraftChanges = draft != null;

  const handleSave = async () => {
    if (!draft) return;
    try {
      await update.mutateAsync(draft);
      setDraft(null);
    } catch {
      // notify handled in hook
    }
  };

  const handleDiscard = () => setDraft(null);

  if (isLoading && !current) {
    return (
      <div className="p-6 border bg-card border-border flex items-center justify-center">
        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 border bg-card border-border space-y-5">
      <div>
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground">House style</p>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
          Drafting conventions applied to every generated document.
        </p>
      </div>

      {/* Heading depth + voice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
            Preferred heading depth
          </label>
          <select
            value={activeDraft.preferred_heading_depth ?? 3}
            onChange={(e) => setField('preferred_heading_depth', Number(e.target.value))}
            className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                H{n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-normal tracking-[-0.025em] text-foreground block mb-1">
            Preferred voice
          </label>
          <select
            value={activeDraft.preferred_voice ?? 'third_person'}
            onChange={(e) => setField('preferred_voice', e.target.value as HouseStyleVoice)}
            className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground"
          >
            {VOICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Section label aliases */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Section label aliases
          </label>
          <button
            type="button"
            onClick={addAlias}
            className="px-2 py-1 text-[11px] font-normal tracking-[-0.025em] border border-border rounded-md text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        </div>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-3">
          e.g. "Risk Factors" → "Key Considerations" — applied across every deliverable.
        </p>
        {aliasEntries.length === 0 ? (
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground italic">
            No aliases configured.
          </p>
        ) : (
          <div className="space-y-2">
            {aliasEntries.map(([key, value], idx) => (
              <div key={`${key}-${idx}`} className="flex items-center gap-2">
                <input
                  type="text"
                  value={key}
                  placeholder="Source label"
                  onChange={(e) => updateAlias(key, e.target.value, value)}
                  className="flex-1 px-0 py-1.5 text-xs bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                />
                <span className="text-xs text-muted-foreground">→</span>
                <input
                  type="text"
                  value={value}
                  placeholder="Aliased label"
                  onChange={(e) => updateAlias(key, key, e.target.value)}
                  className="flex-1 px-0 py-1.5 text-xs bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => removeAlias(key)}
                  className="p-1 text-muted-foreground hover:text-red-500"
                  title="Remove alias"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Boilerplate disclaimers */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Boilerplate disclaimers (per type)
          </label>
          <button
            type="button"
            onClick={addDisclaimer}
            className="px-2 py-1 text-[11px] font-normal tracking-[-0.025em] border border-border rounded-md text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        </div>
        {disclaimerEntries.length === 0 ? (
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground italic">
            No boilerplate disclaimers configured.
          </p>
        ) : (
          <div className="space-y-3">
            {disclaimerEntries.map(([key, value], idx) => (
              <div key={`${key}-${idx}`} className="space-y-1">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={key}
                    placeholder="Artifact type (e.g. opinion_letter)"
                    onChange={(e) => updateDisclaimer(key, e.target.value, value)}
                    className="flex-1 px-0 py-1.5 text-xs bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => removeDisclaimer(key)}
                    className="p-1 text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <textarea
                  value={value}
                  placeholder="Disclaimer text (emitted verbatim)"
                  onChange={(e) => updateDisclaimer(key, key, e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 text-xs bg-muted/30 border border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground resize-y"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save / discard */}
      {hasDraftChanges && (
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <button
            type="button"
            onClick={handleDiscard}
            disabled={update.isPending}
            className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md disabled:opacity-50"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={update.isPending}
            className={cn(
              'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5',
              update.isPending && 'opacity-50 cursor-not-allowed',
            )}
          >
            {update.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
            Save house style
          </button>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// OVERRIDE EDITOR (inline card)
// =============================================================================

interface OverrideEditorProps {
  type: ArtifactTypeDescriptor;
  override: TemplateOverride | undefined;
  onClose: () => void;
}

function OverrideEditor({ type, override, onClose }: OverrideEditorProps) {
  const upsert = useUpsertTemplateOverride();
  const remove = useRemoveTemplateOverride();

  const [enabled, setEnabled] = useState<boolean>(override?.enabled ?? true);
  const [replaceSections, setReplaceSections] = useState<boolean>(override?.replace_sections ?? false);
  const [sections, setSections] = useState<TemplateSection[]>(override?.sections ?? []);
  const [guidance, setGuidance] = useState(override?.guidance ?? '');
  const [citation, setCitation] = useState<CitationConvention | ''>(
    override?.citation_convention ?? '',
  );
  const [disclaimer, setDisclaimer] = useState(override?.boilerplate_disclaimer ?? '');

  const addSection = () => {
    setSections((prev) => [...prev, { name: '', min_words: undefined }]);
  };

  const updateSection = (idx: number, patch: Partial<TemplateSection>) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const removeSection = (idx: number) => {
    setSections((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    try {
      await upsert.mutateAsync({
        artifactType: type.type,
        body: {
          enabled,
          replace_sections: replaceSections,
          sections: sections.length > 0 ? sections : undefined,
          guidance: guidance.trim() || undefined,
          citation_convention: citation || undefined,
          boilerplate_disclaimer: disclaimer.trim() || undefined,
        },
      });
      onClose();
    } catch {
      // notify handled in hook
    }
  };

  const handleClear = async () => {
    try {
      await remove.mutateAsync(type.type);
      onClose();
    } catch {
      // notify handled in hook
    }
  };

  const inFlight = upsert.isPending || remove.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="overflow-hidden"
    >
      <div className="p-6 border-t border-border bg-muted/20 space-y-4">
        {/* Enabled + replace_sections toggles */}
        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-3.5 w-3.5"
            />
            <span className="text-xs font-normal tracking-[-0.025em] text-foreground">Enabled</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={replaceSections}
              onChange={(e) => setReplaceSections(e.target.checked)}
              className="h-3.5 w-3.5"
            />
            <span className="text-xs font-normal tracking-[-0.025em] text-foreground">
              Replace sections (otherwise append)
            </span>
          </label>
        </div>

        {/* Sections editor */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-normal tracking-[-0.025em] text-foreground">Sections</label>
            <button
              type="button"
              onClick={addSection}
              className="px-2 py-1 text-[11px] font-normal tracking-[-0.025em] border border-border rounded-md text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              Add section
            </button>
          </div>
          {sections.length === 0 ? (
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground italic">
              No custom sections.
            </p>
          ) : (
            <div className="space-y-2">
              {sections.map((s, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={s.name}
                    placeholder="Section name"
                    onChange={(e) => updateSection(idx, { name: e.target.value })}
                    className="flex-1 px-0 py-1.5 text-xs bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
                  />
                  <input
                    type="number"
                    value={s.min_words ?? ''}
                    placeholder="Min words"
                    onChange={(e) =>
                      updateSection(idx, {
                        min_words: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-24 px-0 py-1.5 text-xs bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => removeSection(idx)}
                    className="p-1 text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Guidance */}
        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-foreground block mb-1">
            Per-type guidance
          </label>
          <textarea
            value={guidance}
            onChange={(e) => setGuidance(e.target.value)}
            rows={3}
            placeholder="e.g. 'Our fairness opinions always include a carve-out for synergies.'"
            className="w-full px-3 py-2 text-xs bg-background border border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground resize-y"
          />
        </div>

        {/* Citation convention */}
        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-foreground block mb-1">
            Citation convention
          </label>
          <select
            value={citation}
            onChange={(e) => setCitation((e.target.value as CitationConvention) || '')}
            className="w-full px-0 py-2 text-xs bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground"
          >
            <option value="">Default</option>
            {CITATION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {/* Boilerplate disclaimer */}
        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-foreground block mb-1">
            Boilerplate disclaimer
          </label>
          <textarea
            value={disclaimer}
            onChange={(e) => setDisclaimer(e.target.value)}
            rows={2}
            placeholder="Fixed disclaimer text the LLM must emit verbatim."
            className="w-full px-3 py-2 text-xs bg-background border border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground resize-y"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
          {override ? (
            <button
              type="button"
              onClick={handleClear}
              disabled={inFlight}
              className={cn(
                'px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-red-500 hover:text-red-600 border border-border rounded-md disabled:opacity-50 inline-flex items-center gap-1.5',
              )}
            >
              {remove.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
              Clear override
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={inFlight}
              className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground border border-border rounded-md disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={inFlight}
              className={cn(
                'px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded-md inline-flex items-center gap-1.5',
                inFlight && 'opacity-50 cursor-not-allowed',
              )}
            >
              {upsert.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
              Save override
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function TemplateOverridesSection() {
  const { data: types, isLoading: typesLoading, error: typesError } = useArtifactTypes();
  const { data: overrides, isLoading: overridesLoading } = useTemplateOverrides();

  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string | null>(null);
  const [openTypeKey, setOpenTypeKey] = useState<string | null>(null);

  const overrideMap = useMemo(() => {
    const map = new Map<string, TemplateOverride>();
    (overrides ?? []).forEach((o) => map.set(o.artifact_type, o));
    return map;
  }, [overrides]);

  const industries = useMemo(() => {
    const set = new Set<string>();
    (types ?? []).forEach((t) => set.add(t.industry));
    return Array.from(set).sort();
  }, [types]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (types ?? []).filter((t) => {
      if (industryFilter && t.industry !== industryFilter) return false;
      if (!q) return true;
      return (
        t.label.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q) ||
        (t.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [types, search, industryFilter]);

  // Group filtered types by industry for stable rendering.
  const grouped = useMemo(() => {
    const byIndustry = new Map<string, ArtifactTypeDescriptor[]>();
    for (const t of filtered) {
      if (!byIndustry.has(t.industry)) byIndustry.set(t.industry, []);
      byIndustry.get(t.industry)!.push(t);
    }
    return byIndustry;
  }, [filtered]);

  const totalOverrides = overrides?.length ?? 0;

  return (
    <div className="space-y-1">
      {/* ============================================================= */}
      {/* HEADER                                                         */}
      {/* ============================================================= */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Document Types
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            Per-tenant overrides and house style for generated documents. {types?.length ?? 0} types, {totalOverrides} custom.
          </p>
        </div>
      </div>

      {/* ============================================================= */}
      {/* HOUSE STYLE                                                    */}
      {/* ============================================================= */}
      <div className="pt-4">
        <HouseStylePanel />
      </div>

      {/* ============================================================= */}
      {/* SEARCH + INDUSTRY FILTER                                       */}
      {/* ============================================================= */}
      <div className="pt-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 flex items-center gap-2 px-3 py-2 border border-border bg-card rounded-md">
            <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search document types…"
              className="flex-1 bg-transparent border-0 focus:outline-none focus:ring-0 text-sm font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {industries.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            <button
              type="button"
              onClick={() => setIndustryFilter(null)}
              className={cn(
                'px-2.5 py-1 text-[11px] font-normal tracking-[-0.025em] rounded-md border',
                industryFilter === null
                  ? 'bg-foreground text-background border-foreground'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              All
            </button>
            {industries.map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => setIndustryFilter(ind === industryFilter ? null : ind)}
                className={cn(
                  'px-2.5 py-1 text-[11px] font-normal tracking-[-0.025em] rounded-md border',
                  industryFilter === ind
                    ? 'bg-foreground text-background border-foreground'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {INDUSTRY_LABELS[ind] ?? ind}
              </button>
            ))}
          </div>
        )}

        {/* ============================================================= */}
        {/* TYPE LIST                                                      */}
        {/* ============================================================= */}
        {(typesLoading || overridesLoading) && !types && (
          <div className="p-6 border bg-card border-border flex items-center justify-center">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        )}

        {typesError && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-red-500 text-center">
              Failed to load document types.
            </p>
          </div>
        )}

        {!typesLoading && filtered.length === 0 && (
          <div className="p-6 border bg-card border-border">
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground text-center">
              No document types match your filters.
            </p>
          </div>
        )}

        {!typesLoading && filtered.length > 0 && (
          <div className="max-h-[640px] overflow-y-auto border bg-card border-border">
            {Array.from(grouped.entries()).map(([industry, items]) => (
              <div key={industry}>
                <div className="px-6 py-2 bg-muted/40 border-b border-border">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                    {INDUSTRY_LABELS[industry] ?? industry} · {items.length}
                  </p>
                </div>
                {items.map((type) => {
                  const override = overrideMap.get(type.type);
                  const isOpen = openTypeKey === type.type;
                  return (
                    <div key={type.type} className="border-b border-border last:border-b-0">
                      <button
                        type="button"
                        onClick={() => setOpenTypeKey(isOpen ? null : type.type)}
                        className="w-full flex items-center gap-3 px-6 py-3 hover:bg-muted/30 text-left transition-colors"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                              {type.label}
                            </p>
                            {override && (
                              <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded border border-border bg-muted text-muted-foreground flex-shrink-0">
                                custom
                              </span>
                            )}
                            {override && override.enabled === false && (
                              <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded border border-red-200 bg-red-50 text-red-600 dark:border-red-900/40 dark:bg-red-950/20 dark:text-red-400 flex-shrink-0">
                                disabled
                              </span>
                            )}
                          </div>
                          {type.description && (
                            <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground mt-0.5 truncate">
                              {type.description}
                            </p>
                          )}
                        </div>
                        <span className="text-[11px] font-mono tracking-[-0.025em] text-muted-foreground flex-shrink-0">
                          {type.type}
                        </span>
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <OverrideEditor
                            key={`editor-${type.type}`}
                            type={type}
                            override={override}
                            onClose={() => setOpenTypeKey(null)}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
