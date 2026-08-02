/**
 * FeatureFlagsSection (v4 April 2026 — Phase 4)
 *
 * Admin-only tenant feature flag overrides. Backend exposes:
 *   GET    /v1/admin/flags                      — list current overrides
 *   POST   /v1/admin/flags/{flag_name}          — upsert override
 *   DELETE /v1/admin/flags/{flag_name}          — clear override (revert to default)
 *
 * Flags can optionally be scoped to a list of agent IDs (comma-separated in
 * the UI). A flag that isn't in the response is running at its default.
 *
 * Visual language mirrors sibling admin sections (LearningSection,
 * ArtifactTemplatesSection, PeopleSection):
 *   - `space-y-1` outer stack
 *   - `p-6 border bg-card border-border` cards
 *   - `text-sm font-normal tracking-[-0.025em]` labels
 *   - Toasts come from the `notify` facade inside the mutation hooks
 */

'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Loader2,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  ToggleRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useTenantFlags,
  useUpsertFlag,
  useRemoveFlag,
} from '@/hooks/useAdmin';
import type { TenantFeatureFlag } from '@/lib/api/admin';

// =============================================================================
// KNOWN FLAG REGISTRY
// =============================================================================

interface KnownFlag {
  key: string;
  label: string;
  description: string;
  defaultEnabled: boolean;
  group?: 'Industry rollout';
}

/**
 * Well-known flags documented in the April 2026 backend update. The UI shows
 * these rows even when no override exists, so admins can flip defaults
 * without knowing the exact keys.
 */
const KNOWN_FLAGS: KnownFlag[] = [
  // Core product flags
  {
    key: 'artifact_synthesis_enabled',
    label: 'Artifact synthesis engine',
    description:
      'Phase 1 synthesis engine that expands findings into deep documents. Off = legacy renderer (chat response IS the artifact).',
    defaultEnabled: true,
  },
  {
    key: 'vault_streaming_downloads_enabled',
    label: 'Vault streaming downloads',
    description:
      'Large files stream via chunked response. Off = buffered in worker memory (legacy path).',
    defaultEnabled: true,
  },
  {
    key: 'vault_deterministic_chunk_uuids_enabled',
    label: 'Deterministic ingestion chunk UUIDs',
    description:
      'Reindex becomes idempotent (upsert). Off = concurrent reindex can double chunks (legacy).',
    defaultEnabled: true,
  },
  {
    key: 'vault_embedding_budget_enforced',
    label: 'Embedding budget enforcement',
    description:
      'Reject bulk ops that exceed the daily cap. Off = observe-only (usage logged to the dashboard).',
    defaultEnabled: false,
  },
  // Phase 7 industry rollout flags
  ...(
    [
      ['legal', 'Legal'],
      ['finance', 'Finance'],
      ['insurance', 'Insurance'],
      ['cre', 'Commercial Real Estate'],
      ['residential_re', 'Residential Real Estate'],
      ['consulting', 'Consulting'],
      ['marketing', 'Marketing'],
      ['business_ops', 'Business Ops'],
    ] as const
  ).map(([slug, label]): KnownFlag => ({
    key: `phase7_${slug}_enabled`,
    label: `${label} templates`,
    description: `Phase 7 Stage 4 per-tenant template overrides for ${label.toLowerCase()} documents.`,
    defaultEnabled: true,
    group: 'Industry rollout',
  })),
];

// =============================================================================
// HELPERS
// =============================================================================

function resolveOverride(flagKey: string, overrides: TenantFeatureFlag[] | undefined): TenantFeatureFlag | undefined {
  return overrides?.find((o) => o.flag_name === flagKey);
}

function formatScopeList(agentIds: string[] | undefined): string {
  if (!agentIds || agentIds.length === 0) return '';
  return agentIds.join(', ');
}

function parseScopeInput(raw: string): string[] | undefined {
  const trimmed = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return trimmed.length > 0 ? trimmed : undefined;
}

// =============================================================================
// ROW
// =============================================================================

interface FlagRowProps {
  flag: KnownFlag;
  override: TenantFeatureFlag | undefined;
  disabled: boolean;
  onToggle: (enabled: boolean, scopedAgentIds: string[] | undefined) => void;
  onClear: () => void;
}

function FlagRow({ flag, override, disabled, onToggle, onClear }: FlagRowProps) {
  const enabled = override?.enabled ?? flag.defaultEnabled;
  const scoped = override?.scoped_agent_ids;
  const isOverridden = override != null;
  const [scopeInput, setScopeInput] = useState(formatScopeList(scoped));
  const [scopeDirty, setScopeDirty] = useState(false);

  return (
    <div className="flex items-start gap-4 px-6 py-4 border-b border-border last:border-b-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
            {flag.label}
          </p>
          {isOverridden && (
            <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.025em] rounded border border-border bg-muted text-muted-foreground">
              custom
            </span>
          )}
        </div>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
          {flag.description}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="text"
            value={scopeInput}
            placeholder="Scope to agent IDs (optional, comma-separated)"
            onChange={(e) => {
              setScopeInput(e.target.value);
              setScopeDirty(true);
            }}
            onBlur={() => {
              if (!scopeDirty) return;
              setScopeDirty(false);
              onToggle(enabled, parseScopeInput(scopeInput));
            }}
            disabled={disabled}
            className="flex-1 px-0 py-1 text-xs bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground disabled:opacity-50"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => onToggle(!enabled, parseScopeInput(scopeInput))}
          disabled={disabled}
          className={cn(
            'relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0',
            enabled ? 'bg-foreground' : 'bg-muted-foreground/30',
            disabled && 'opacity-50 cursor-not-allowed',
          )}
        >
          <span
            className={cn(
              'inline-block h-3.5 w-3.5 rounded-full bg-background transition-transform',
              enabled ? 'translate-x-[18px]' : 'translate-x-0.5',
            )}
          />
        </button>
        {isOverridden && (
          <button
            type="button"
            onClick={onClear}
            disabled={disabled}
            title="Revert to default"
            className={cn(
              'p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted',
              disabled && 'opacity-50 cursor-not-allowed',
            )}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function FeatureFlagsSection() {
  const { data: overrides, isLoading, error } = useTenantFlags();
  const upsert = useUpsertFlag();
  const remove = useRemoveFlag();

  const [industryExpanded, setIndustryExpanded] = useState(false);

  const actionInFlight = upsert.isPending || remove.isPending;

  // Partition known flags into "core" and "industry" groups.
  const { coreFlags, industryFlags } = useMemo(() => {
    const core: KnownFlag[] = [];
    const industry: KnownFlag[] = [];
    for (const f of KNOWN_FLAGS) {
      if (f.group === 'Industry rollout') industry.push(f);
      else core.push(f);
    }
    return { coreFlags: core, industryFlags: industry };
  }, []);

  // Any flag in the API response that we don't know about — show in a separate
  // "Other" block so admins aren't blindsided by new backend flags.
  const unknownOverrides = useMemo(() => {
    if (!overrides) return [];
    const known = new Set(KNOWN_FLAGS.map((f) => f.key));
    return overrides.filter((o) => !known.has(o.flag_name));
  }, [overrides]);

  const handleToggle = (flagKey: string) =>
    (enabled: boolean, scopedAgentIds: string[] | undefined) => {
      upsert.mutate({
        flagName: flagKey,
        body: { enabled, scoped_agent_ids: scopedAgentIds },
      });
    };

  const handleClear = (flagKey: string) => () => {
    remove.mutate(flagKey);
  };

  return (
    <div className="space-y-1">
      {/* ============================================================= */}
      {/* HEADER                                                         */}
      {/* ============================================================= */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground flex items-center gap-2">
            <ToggleRight className="w-4 h-4" />
            Feature Flags
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            Tenant-scoped overrides for platform features. Clear an override to
            revert to the platform default.
          </p>
        </div>
      </div>

      {isLoading && !overrides && (
        <div className="p-6 border bg-card border-border flex items-center justify-center">
          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        </div>
      )}

      {error && (
        <div className="p-6 border bg-card border-border">
          <p className="text-xs font-normal tracking-[-0.025em] text-red-500 text-center">
            Failed to load feature flags.
          </p>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {/* ==================================================== */}
          {/* CORE FLAGS                                            */}
          {/* ==================================================== */}
          <div className="pt-4">
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
              Platform
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
              Core Vault + synthesis flags
            </p>
            <div className="border bg-card border-border overflow-hidden">
              {coreFlags.map((flag) => (
                <FlagRow
                  key={flag.key}
                  flag={flag}
                  override={resolveOverride(flag.key, overrides)}
                  disabled={actionInFlight}
                  onToggle={handleToggle(flag.key)}
                  onClear={handleClear(flag.key)}
                />
              ))}
            </div>
          </div>

          {/* ==================================================== */}
          {/* INDUSTRY ROLLOUT (collapsible per backend's UX tip)   */}
          {/* ==================================================== */}
          <div className="pt-6">
            <button
              type="button"
              onClick={() => setIndustryExpanded((v) => !v)}
              className="w-full flex items-center gap-2 mb-1 text-left group"
            >
              {industryExpanded ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              )}
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                Industry rollout
              </p>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Phase 7 per-industry canary flags (8)
              </span>
            </button>
            <AnimatePresence>
              {industryExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="border bg-card border-border overflow-hidden mt-3">
                    {industryFlags.map((flag) => (
                      <FlagRow
                        key={flag.key}
                        flag={flag}
                        override={resolveOverride(flag.key, overrides)}
                        disabled={actionInFlight}
                        onToggle={handleToggle(flag.key)}
                        onClear={handleClear(flag.key)}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ==================================================== */}
          {/* UNKNOWN FLAGS                                         */}
          {/* ==================================================== */}
          {unknownOverrides.length > 0 && (
            <div className="pt-6">
              <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">
                Other overrides
              </p>
              <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-4">
                Flags set by the backend that aren't documented here yet.
              </p>
              <div className="border bg-card border-border overflow-hidden">
                {unknownOverrides.map((o) => (
                  <FlagRow
                    key={o.flag_name}
                    flag={{
                      key: o.flag_name,
                      label: o.flag_name,
                      description: 'Custom override not documented in the frontend.',
                      defaultEnabled: o.enabled,
                    }}
                    override={o}
                    disabled={actionInFlight}
                    onToggle={(enabled, scopedAgentIds) =>
                      upsert.mutate({
                        flagName: o.flag_name,
                        body: { enabled, scoped_agent_ids: scopedAgentIds },
                      })
                    }
                    onClear={() => remove.mutate(o.flag_name)}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
