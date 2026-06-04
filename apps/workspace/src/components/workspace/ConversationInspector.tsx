/**
 * ConversationInspector — right-rail panel attached to the active conversation.
 *
 * Phase H reframe (2026-05): the matter primitive is backend infrastructure.
 * There is NO standalone Matters page. Engagement awareness lives here, on
 * the conversation surface, behind a small toggle in the chat header.
 *
 * Surfaces:
 *  - Engagement strip: name, primary agent, status
 *  - Owners list (Phase I D): primary + co-owners + observers, add/remove
 *  - KPIs sub-panel (Phase I A): cycles, surfaces, follow-ons, cost
 *  - Other conversations on this engagement
 *  - Recent activity (vault uploads / artifacts / delegations)
 *  - Reassignment-suggestion soft prompt
 *  - Settings drawer (async toggle, surfacing toggle, caps, quiet hours, reassign)
 *  - Share-with-client drawer (Phase I B): token shown once + revoke list
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Settings2,
  ArrowRightLeft,
  AlertTriangle,
  Loader2,
  Calendar,
  AlertCircle,
  CircleCheck,
  Share2,
  UserPlus,
  Trash2,
  Copy,
  Plus,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { useMattersStore, useAgentsStore, useChatStore, useUIStore } from '@/stores';
import { formatRelativeTime } from '@/utils';
import { cn } from '@/lib/utils';
import { notify } from '@/lib/notify';
import { ApiError } from '@/lib/api/errors';
import type {
  AddOwnerRequest,
  CreateShareRequest,
  CreateShareResponse,
  MatterEntityType,
  MatterOwner,
  MatterStatus,
  ShareAudienceLabel,
  ShareTokenPermissions,
  WorkplanItem,
} from '@/stores/matters/types';

const ENTITY_LABEL: Record<MatterEntityType, string> = {
  matter: 'Matter',
  deal: 'Deal',
  property: 'Property',
  claim: 'Claim',
  engagement: 'Engagement',
  campaign: 'Campaign',
  project: 'Project',
};

const STATUS_TONE: Record<MatterStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  paused: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  closed: 'bg-muted text-muted-foreground',
  archived: 'bg-muted text-muted-foreground',
};

const ROLE_LABEL: Record<MatterOwner['role'], string> = {
  primary: 'Primary',
  'co-owner': 'Co-owner',
  observer: 'Observer',
};

const ROLE_TONE: Record<MatterOwner['role'], string> = {
  primary: 'bg-foreground text-background',
  'co-owner': 'bg-muted text-foreground',
  observer: 'bg-muted/60 text-muted-foreground',
};

const SHARE_AUDIENCES: Array<{ value: ShareAudienceLabel; label: string }> = [
  { value: 'client', label: 'Client' },
  { value: 'opposing_counsel', label: 'Opposing counsel' },
  { value: 'regulator', label: 'Regulator' },
  { value: 'partner_firm', label: 'Partner firm' },
  { value: 'other', label: 'Other' },
];

// =============================================================================
// MAIN INSPECTOR
// =============================================================================

export interface ConversationInspectorProps {
  matterId: string;
  onClose: () => void;
}

export function ConversationInspector({ matterId, onClose }: ConversationInspectorProps) {
  const detail = useMattersStore((s) => s.detailById[matterId]);
  const owners = useMattersStore((s) => s.ownersById[matterId]);
  const kpis = useMattersStore((s) => s.kpisById[matterId]);
  const isLoadingDetail = useMattersStore((s) => s.isLoadingDetail);
  const fetchMatterDetail = useMattersStore((s) => s.fetchMatterDetail);
  const fetchMatterWorkplan = useMattersStore((s) => s.fetchMatterWorkplan);
  const fetchMatterOwners = useMattersStore((s) => s.fetchMatterOwners);
  const fetchMatterKPIs = useMattersStore((s) => s.fetchMatterKPIs);

  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showKpis, setShowKpis] = useState(false);
  const [showAddOwner, setShowAddOwner] = useState(false);

  // Initial load — full detail + owners + KPIs in parallel.
  useEffect(() => {
    void fetchMatterDetail(matterId);
    void fetchMatterOwners(matterId);
    void fetchMatterKPIs(matterId);
  }, [matterId, fetchMatterDetail, fetchMatterOwners, fetchMatterKPIs]);

  // Light workplan poll while the panel is open.
  useEffect(() => {
    const id = setInterval(() => void fetchMatterWorkplan(matterId), 30_000);
    return () => clearInterval(id);
  }, [matterId, fetchMatterWorkplan]);

  // Close on Esc.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showSettings && !showShare && !showAddOwner) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, showSettings, showShare, showAddOwner]);

  return (
    <aside
      className="fixed right-0 top-[52px] bottom-0 w-full sm:w-[400px] flex flex-col bg-popover border-l border-border shadow-xl z-30 animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]"
      role="complementary"
      aria-label="Engagement inspector"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
        <span className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground">
          Engagement
        </span>
        <button
          onClick={onClose}
          className="p-1.5 rounded transition-colors hover:bg-muted text-muted-foreground hover:text-foreground"
          aria-label="Close inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {isLoadingDetail && !detail ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
          </div>
        ) : !detail ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-foreground mb-1">Engagement not found</p>
            <p className="text-xs text-muted-foreground">
              It may have been archived or belongs to another tenant.
            </p>
          </div>
        ) : (
          <div className="px-4 py-4 space-y-5">
            {/* Engagement strip */}
            <section>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  {ENTITY_LABEL[detail.matter.entity_type] ?? detail.matter.entity_type}
                </span>
                <span
                  className={cn(
                    'text-[10px] font-medium tracking-[-0.07em] px-1.5 py-0.5 rounded',
                    STATUS_TONE[detail.matter.status],
                  )}
                >
                  {detail.matter.status}
                </span>
                {detail.matter.priority === 'high' && (
                  <span className="text-[10px] font-medium tracking-[-0.07em] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                    High priority
                  </span>
                )}
              </div>
              <h2 className="text-sm font-semibold tracking-[-0.07em] text-foreground leading-snug">
                {detail.matter.name}
              </h2>
            </section>

            {/* Reassignment suggestion soft prompt */}
            {detail.reassignment_suggestion && (
              <ReassignmentBanner matterId={matterId} suggestion={detail.reassignment_suggestion} />
            )}

            {/* Owners (Phase I D) */}
            <section>
              <SectionHeader
                title="Owners"
                count={owners?.length}
                action={{
                  label: 'Add',
                  icon: UserPlus,
                  onClick: () => setShowAddOwner(true),
                }}
              />
              <ul className="space-y-1">
                {(owners ?? []).map((owner) => (
                  <OwnerRow key={owner.agent_id} matterId={matterId} owner={owner} />
                ))}
                {!owners && (
                  <li className="text-xs text-muted-foreground italic">Loading…</li>
                )}
                {owners && owners.length === 0 && (
                  <li className="text-xs text-muted-foreground italic">
                    Just the primary agent.
                  </li>
                )}
              </ul>
            </section>

            {/* KPIs (Phase I A) — collapsible sub-panel */}
            {kpis && (
              <section>
                <button
                  type="button"
                  onClick={() => setShowKpis((v) => !v)}
                  className="flex items-center gap-1.5 w-full text-left mb-2 text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ChevronRight
                    className={cn(
                      'w-3 h-3 transition-transform',
                      showKpis && 'rotate-90',
                    )}
                  />
                  Engagement metrics · 30 days
                </button>
                {showKpis && <KpiGrid kpis={kpis} />}
              </section>
            )}

            {/* Workplan summary + next move */}
            <section className="space-y-2">
              <div>
                <SectionHeader title="Summary" />
                <p className="text-xs font-normal tracking-[-0.07em] text-foreground leading-relaxed whitespace-pre-wrap">
                  {detail.workplan.summary || (
                    <span className="text-muted-foreground italic">No summary yet.</span>
                  )}
                </p>
              </div>
              <div>
                <SectionHeader title="Next planned move" />
                <p className="text-xs font-normal tracking-[-0.07em] text-foreground leading-relaxed whitespace-pre-wrap">
                  {detail.workplan.next_planned_move || (
                    <span className="text-muted-foreground italic">Nothing planned.</span>
                  )}
                </p>
              </div>
            </section>

            {/* Workplan items + blockers + deadlines */}
            {detail.workplan.open_items.length > 0 && (
              <section>
                <SectionHeader title="Open items" count={detail.workplan.open_items.length} />
                <ul className="space-y-1">
                  {detail.workplan.open_items.slice(0, 6).map((it) => (
                    <WorkplanItemRow key={it.item_id} item={it} />
                  ))}
                </ul>
              </section>
            )}
            {detail.workplan.blockers.length > 0 && (
              <section>
                <SectionHeader title="Blockers" count={detail.workplan.blockers.length} />
                <ul className="space-y-1.5">
                  {detail.workplan.blockers.slice(0, 4).map((b) => (
                    <li key={b.blocker_id} className="flex items-start gap-2">
                      <AlertCircle className="w-3 h-3 mt-0.5 text-amber-500 flex-shrink-0" />
                      <span className="text-xs font-normal tracking-[-0.07em] text-foreground leading-relaxed">
                        {b.description}
                        <span className="ml-1 text-muted-foreground/70">
                          · since {formatRelativeTime(b.since)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {detail.workplan.upcoming_deadlines.length > 0 && (
              <section>
                <SectionHeader title="Deadlines" count={detail.workplan.upcoming_deadlines.length} />
                <ul className="space-y-1.5">
                  {detail.workplan.upcoming_deadlines.slice(0, 4).map((d) => (
                    <li key={d.deadline_id} className="flex items-start gap-2">
                      <Calendar className="w-3 h-3 mt-0.5 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs font-normal tracking-[-0.07em] text-foreground leading-relaxed">
                        {d.what}
                        <span className="ml-1 text-muted-foreground/70">
                          · {formatRelativeTime(d.when_utc)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Other conversations on this engagement */}
            {detail.recent_conversations.length > 0 && (
              <section>
                <SectionHeader
                  title="Other conversations"
                  count={detail.recent_conversations.length}
                />
                <ul className="space-y-px">
                  {detail.recent_conversations.slice(0, 6).map((c) => (
                    <ConversationRow key={c.conversation_id} conv={c} onClose={onClose} />
                  ))}
                </ul>
              </section>
            )}

            {/* Recent activity */}
            {(detail.recent_artifacts.length > 0 ||
              detail.recent_vault_files.length > 0 ||
              detail.delegated_work_in_flight.length > 0) && (
              <section>
                <SectionHeader title="Recent activity" />
                <ul className="space-y-1">
                  {detail.recent_vault_files.slice(0, 3).map((f) => (
                    <li
                      key={f.file_id}
                      className="flex items-center gap-2 text-xs font-normal tracking-[-0.07em] text-foreground"
                    >
                      <Clock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      <span className="truncate flex-1">{f.name}</span>
                      <span className="text-muted-foreground/70 flex-shrink-0">
                        {formatRelativeTime(f.uploaded_at)}
                      </span>
                    </li>
                  ))}
                  {detail.recent_artifacts.slice(0, 3).map((a) => (
                    <li
                      key={a.artifact_id}
                      className="flex items-center gap-2 text-xs font-normal tracking-[-0.07em] text-foreground"
                    >
                      <Clock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      <span className="truncate flex-1">{a.title}</span>
                      <span className="text-muted-foreground/70 flex-shrink-0">
                        {formatRelativeTime(a.created_at)}
                      </span>
                    </li>
                  ))}
                  {detail.delegated_work_in_flight.slice(0, 3).map((d) => (
                    <li
                      key={d.consultation_id}
                      className="flex items-center gap-2 text-xs font-normal tracking-[-0.07em] text-foreground"
                    >
                      <Loader2 className="w-3 h-3 text-muted-foreground animate-spin flex-shrink-0" />
                      <span className="truncate flex-1">
                        Delegating to {d.to_agent.replace(/_/g, ' ')}
                      </span>
                      <span className="text-muted-foreground/70 flex-shrink-0">
                        {d.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Footer actions */}
      {detail && (
        <div className="px-4 py-3 border-t border-border flex-shrink-0 flex items-center gap-2">
          <button
            onClick={() => setShowShare(true)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] border border-border hover:bg-muted transition-colors text-foreground"
          >
            <Share2 className="w-3 h-3" />
            Share
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] border border-border hover:bg-muted transition-colors text-foreground"
          >
            <Settings2 className="w-3 h-3" />
            Settings
          </button>
        </div>
      )}

      {/* Modals */}
      {showSettings && (
        <SettingsDrawer matterId={matterId} onClose={() => setShowSettings(false)} />
      )}
      {showShare && (
        <ShareDrawer matterId={matterId} onClose={() => setShowShare(false)} />
      )}
      {showAddOwner && (
        <AddOwnerModal matterId={matterId} onClose={() => setShowAddOwner(false)} />
      )}
    </aside>
  );
}

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

function SectionHeader({
  title,
  count,
  action,
}: {
  title: string;
  count?: number;
  action?: { label: string; icon: React.ComponentType<{ className?: string }>; onClick: () => void };
}) {
  return (
    <div className="flex items-center justify-between mb-1.5">
      <h3 className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
        {title}
        {typeof count === 'number' && (
          <span className="ml-1 text-muted-foreground/60">· {count}</span>
        )}
      </h3>
      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
        >
          <action.icon className="w-2.5 h-2.5" />
          {action.label}
        </button>
      )}
    </div>
  );
}

function OwnerRow({ matterId, owner }: { matterId: string; owner: MatterOwner }) {
  const removeMatterOwner = useMattersStore((s) => s.removeMatterOwner);
  const handleRemove = async () => {
    if (owner.role === 'primary') {
      notify.error('Reassign the primary agent via Settings, not Remove.');
      return;
    }
    try {
      await removeMatterOwner(matterId, owner.agent_id);
      notify.success(`Removed ${owner.agent_id.replace(/_/g, ' ')}`);
    } catch {
      notify.error('Could not remove owner.');
    }
  };
  return (
    <li className="group flex items-center gap-2 py-1">
      <span
        className={cn(
          'inline-flex items-center px-1.5 py-0.5 text-[9px] font-medium tracking-[-0.07em] rounded uppercase flex-shrink-0',
          ROLE_TONE[owner.role],
        )}
      >
        {ROLE_LABEL[owner.role]}
      </span>
      <span className="flex-1 min-w-0 text-xs font-normal tracking-[-0.07em] text-foreground truncate">
        {owner.agent_id.replace(/_/g, ' ')}
      </span>
      {owner.role !== 'primary' && (
        <button
          onClick={handleRemove}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
          aria-label={`Remove ${owner.agent_id}`}
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}
    </li>
  );
}

function WorkplanItemRow({ item }: { item: WorkplanItem }) {
  return (
    <li className="flex items-start gap-2">
      <CircleCheck
        className={cn(
          'w-3 h-3 mt-0.5 flex-shrink-0',
          item.status === 'done' ? 'text-emerald-500/60' : 'text-muted-foreground/40',
        )}
      />
      <span
        className={cn(
          'text-xs font-normal tracking-[-0.07em] leading-relaxed flex-1',
          item.status === 'done' && 'line-through text-muted-foreground',
          item.status === 'blocked' && 'text-amber-700 dark:text-amber-400',
          (item.status === 'open' || item.status === 'in_progress') && 'text-foreground',
          item.status === 'parked' && 'text-muted-foreground',
        )}
      >
        {item.description}
        {item.deadline && (
          <span className="ml-1 text-muted-foreground/70">
            · due {formatRelativeTime(item.deadline)}
          </span>
        )}
      </span>
    </li>
  );
}

function ConversationRow({
  conv,
  onClose,
}: {
  conv: { conversation_id: string; title?: string | null; last_touched_at: string; touch_count: number };
  onClose: () => void;
}) {
  const selectConversation = useChatStore((s) => s.selectConversation);
  const setCurrentRoute = useUIStore((s) => s.setCurrentRoute);
  return (
    <li>
      <button
        onClick={() => {
          selectConversation(conv.conversation_id);
          setCurrentRoute('session');
          onClose();
        }}
        className="w-full flex items-center gap-2 -mx-2 px-2 py-1 rounded hover:bg-foreground/5 transition-colors text-left"
      >
        <span className="flex-1 min-w-0 text-xs font-normal tracking-[-0.07em] text-foreground truncate">
          {conv.title || 'Untitled session'}
        </span>
        <span className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground flex-shrink-0">
          {formatRelativeTime(conv.last_touched_at)}
        </span>
      </button>
    </li>
  );
}

function KpiGrid({ kpis }: { kpis: import('@/stores/matters/types').MatterKPIs }) {
  const stats: Array<{ label: string; value: string; muted?: string }> = [
    { label: 'Cycles', value: String(kpis.cycles_run) },
    {
      label: 'Surfaces',
      value: `${kpis.surfaces_acked_count}/${kpis.surfaces_count}`,
      muted: kpis.surface_precision != null ? `${(kpis.surface_precision * 100).toFixed(0)}% precision` : undefined,
    },
    {
      label: 'Follow-ons',
      value: `${kpis.followons_delivered}/${kpis.followons_promised}`,
      muted: kpis.followon_delivery_rate != null ? `${(kpis.followon_delivery_rate * 100).toFixed(0)}% delivered` : undefined,
    },
    {
      label: 'Cost',
      value: `$${kpis.cost_total_usd.toFixed(2)}`,
      muted: `chat $${kpis.cost_chat_usd.toFixed(2)} · async $${kpis.cost_async_work_usd.toFixed(2)}`,
    },
    { label: 'Delegations', value: String(kpis.delegations_count) },
    { label: 'Errors', value: String(kpis.errors_count) },
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {stats.map((s) => (
        <div key={s.label} className="bg-muted/40 px-2.5 py-2">
          <div className="text-[9px] font-normal tracking-[-0.07em] uppercase text-muted-foreground">
            {s.label}
          </div>
          <div className="text-sm font-medium tracking-[-0.07em] text-foreground tabular-nums mt-0.5">
            {s.value}
          </div>
          {s.muted && (
            <div className="text-[9px] font-normal tracking-[-0.07em] text-muted-foreground/70 mt-0.5">
              {s.muted}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// =============================================================================
// REASSIGNMENT BANNER
// =============================================================================

function ReassignmentBanner({
  matterId,
  suggestion,
}: {
  matterId: string;
  suggestion: NonNullable<
    import('@/stores/matters/types').MatterDetail['reassignment_suggestion']
  >;
}) {
  const reassignMatter = useMattersStore((s) => s.reassignMatter);
  const isReassigning = useMattersStore((s) => s.isReassigning);
  const handleAccept = async () => {
    try {
      await reassignMatter(matterId, {
        assigned_agent_id: suggestion.suggested_agent_id,
        reason: suggestion.reason,
      });
      notify.success(`Reassigned to ${suggestion.suggested_agent_id.replace(/_/g, ' ')}`);
    } catch {
      notify.error('Could not reassign.');
    }
  };
  return (
    <div className="flex items-start gap-2 px-3 py-2.5 border border-amber-500/20 bg-amber-500/5">
      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0 space-y-1.5">
        <p className="text-xs font-normal tracking-[-0.07em] text-foreground leading-relaxed">
          Heavy delegation to{' '}
          <span className="font-semibold">
            {suggestion.suggested_agent_id.replace(/_/g, ' ')}
          </span>
          . Consider reassigning ownership.
        </p>
        <button
          onClick={handleAccept}
          disabled={isReassigning}
          className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {isReassigning ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <ArrowRightLeft className="w-2.5 h-2.5" />}
          Reassign
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// SETTINGS DRAWER (overlays the inspector)
// =============================================================================

function SettingsDrawer({
  matterId,
  onClose,
}: {
  matterId: string;
  onClose: () => void;
}) {
  const detail = useMattersStore((s) => s.detailById[matterId]);
  const patchMatterSettings = useMattersStore((s) => s.patchMatterSettings);
  const reassignMatter = useMattersStore((s) => s.reassignMatter);
  const isSaving = useMattersStore((s) => s.isSavingSettings);
  const isReassigning = useMattersStore((s) => s.isReassigning);
  const agents = useAgentsStore((s) => s.agents);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const matter = detail?.matter;
  const [asyncEnabled, setAsyncEnabled] = useState(matter?.async_work_enabled ?? true);
  const [proactive, setProactive] = useState(matter?.proactive_surfacing_enabled ?? true);
  const [cap, setCap] = useState(matter?.max_proactive_messages_per_day ?? 3);
  const [quietStart, setQuietStart] = useState(matter?.quiet_hours_start_utc ?? 22);
  const [quietEnd, setQuietEnd] = useState(matter?.quiet_hours_end_utc ?? 6);
  const [agentId, setAgentId] = useState(matter?.assigned_agent_id ?? '');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!matter) return;
    setAsyncEnabled(matter.async_work_enabled);
    setProactive(matter.proactive_surfacing_enabled);
    setCap(matter.max_proactive_messages_per_day);
    setQuietStart(matter.quiet_hours_start_utc);
    setQuietEnd(matter.quiet_hours_end_utc);
    setAgentId(matter.assigned_agent_id);
  }, [matter]);

  // Field-level reassign error. Surfaced under the agent picker; cleared
  // on agent change. Backend PATCH returns 400 with a `detail` string for
  // the two real failure modes — we parse it into a friendly message.
  const [reassignFieldError, setReassignFieldError] = useState<string | null>(null);

  const enabledAgents = useMemo(
    () => Array.from(agents.values()).filter((a) => a.status !== 'maintenance'),
    [agents],
  );

  // Clear stale reassign error when the user picks a different agent.
  useEffect(() => {
    setReassignFieldError(null);
  }, [agentId]);

  if (!matter) return null;

  const settingsDirty =
    asyncEnabled !== matter.async_work_enabled ||
    proactive !== matter.proactive_surfacing_enabled ||
    cap !== matter.max_proactive_messages_per_day ||
    quietStart !== matter.quiet_hours_start_utc ||
    quietEnd !== matter.quiet_hours_end_utc;
  const agentDirty = agentId !== matter.assigned_agent_id;

  const handleSaveSettings = async () => {
    try {
      await patchMatterSettings(matterId, {
        async_work_enabled: asyncEnabled,
        proactive_surfacing_enabled: proactive,
        max_proactive_messages_per_day: cap,
        quiet_hours_start_utc: quietStart,
        quiet_hours_end_utc: quietEnd,
      });
      notify.success('Settings saved');
    } catch {
      notify.error('Could not save settings');
    }
  };

  const handleReassign = async () => {
    setReassignFieldError(null);
    try {
      await reassignMatter(matterId, {
        assigned_agent_id: agentId,
        reason: reason.trim() || undefined,
      });
      notify.success('Reassigned');
      setReason('');
    } catch (err) {
      // The PATCH endpoint returns 400 for the only field on the body
      // that can fail validation: `assigned_agent_id`. Parse the detail
      // string into a user-facing message; everything else falls back
      // to the generic toast.
      if (err instanceof ApiError && err.status === 400) {
        const detail = err.message ?? '';
        let fieldMsg: string;
        if (detail.includes('not found in registry')) {
          fieldMsg = "Agent doesn't exist";
        } else if (detail.includes('not enabled for your tenant')) {
          fieldMsg = "Agent isn't available on this tenant";
        } else {
          fieldMsg = detail || 'Reassignment was rejected.';
        }
        setReassignFieldError(fieldMsg);
        return;
      }
      notify.error('Could not reassign');
    }
  };

  return (
    <DrawerScrim onClose={onClose} title="Engagement settings">
      <Section title="Automation">
        <Toggle
          label="Run async cycles between conversations"
          description="Owning agent works the engagement forward while you're away."
          checked={asyncEnabled}
          onChange={setAsyncEnabled}
        />
        <Toggle
          label="Surface proactive messages"
          description="Material findings get pushed to your inbox."
          checked={proactive}
          onChange={setProactive}
        />
      </Section>
      <Section title="Cadence">
        <div className="space-y-3">
          <NumField
            label="Max proactive messages per day"
            value={cap}
            min={0}
            max={20}
            onChange={setCap}
            width="w-24"
          />
          <div className="grid grid-cols-2 gap-3">
            <NumField label="Quiet hours start (UTC)" value={quietStart} min={0} max={23} onChange={setQuietStart} />
            <NumField label="Quiet hours end (UTC)" value={quietEnd} min={0} max={23} onChange={setQuietEnd} />
          </div>
        </div>
      </Section>
      {settingsDirty && (
        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {isSaving && <Loader2 className="w-3 h-3 animate-spin" />}
          Save settings
        </button>
      )}
      <Section title="Primary agent">
        <select
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          className={cn(
            'w-full px-2 py-1.5 border bg-background text-sm font-normal tracking-[-0.07em] text-foreground focus:outline-none transition-colors',
            reassignFieldError
              ? 'border-red-500/60 focus:border-red-500'
              : 'border-border focus:border-foreground/40',
          )}
          aria-invalid={reassignFieldError ? 'true' : 'false'}
          aria-describedby={reassignFieldError ? 'reassign-field-error' : undefined}
        >
          {enabledAgents.length === 0 && <option value={agentId}>{agentId.replace(/_/g, ' ')}</option>}
          {enabledAgents.map((a) => (
            <option key={a.agent_id} value={a.agent_id}>
              {a.name}
            </option>
          ))}
        </select>
        {reassignFieldError && (
          <p
            id="reassign-field-error"
            className="mt-1.5 text-xs font-normal tracking-[-0.07em] text-red-600 dark:text-red-400 leading-relaxed"
          >
            {reassignFieldError}
          </p>
        )}
        {agentDirty && (
          <div className="space-y-2 mt-3">
            <textarea
              value={reason}
              maxLength={500}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              className="w-full px-2 py-1.5 border border-border bg-background text-sm font-normal tracking-[-0.07em] text-foreground focus:outline-none focus:border-foreground/40 resize-none"
              placeholder="Reason (optional)"
            />
            <button
              onClick={handleReassign}
              disabled={isReassigning}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {isReassigning ? <Loader2 className="w-3 h-3 animate-spin" /> : <ArrowRightLeft className="w-3 h-3" />}
              Reassign
            </button>
          </div>
        )}
      </Section>
    </DrawerScrim>
  );
}

// =============================================================================
// SHARE DRAWER (Phase I B)
// =============================================================================

function ShareDrawer({ matterId, onClose }: { matterId: string; onClose: () => void }) {
  const shares = useMattersStore((s) => s.sharesByMatter[matterId]);
  const fetchMatterShares = useMattersStore((s) => s.fetchMatterShares);
  const createMatterShare = useMattersStore((s) => s.createMatterShare);
  const revokeMatterShare = useMattersStore((s) => s.revokeMatterShare);

  const [audience, setAudience] = useState<ShareAudienceLabel>('client');
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [invitedLabel, setInvitedLabel] = useState('');
  const [perms, setPerms] = useState<ShareTokenPermissions>({
    workplan_summary: true,
    decisions: false,
    blockers: false,
    upcoming_deadlines: true,
    memories: false,
  });
  const [creating, setCreating] = useState(false);
  const [justCreated, setJustCreated] = useState<CreateShareResponse | null>(null);

  useEffect(() => {
    void fetchMatterShares(matterId);
  }, [matterId, fetchMatterShares]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCreate = async () => {
    setCreating(true);
    const req: CreateShareRequest = {
      audience_label: audience,
      expires_in_days: expiresInDays,
      invited_label: invitedLabel.trim() || undefined,
      permissions: perms,
    };
    try {
      const res = await createMatterShare(matterId, req);
      setJustCreated(res);
      notify.success('Share created — copy the link before closing.');
    } catch {
      notify.error('Could not create share.');
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = (text: string) => {
    void navigator.clipboard.writeText(text);
    notify.success('Copied');
  };

  const handleRevoke = async (shareId: string) => {
    try {
      await revokeMatterShare(matterId, shareId);
      notify.success('Share revoked');
    } catch {
      notify.error('Could not revoke share.');
    }
  };

  return (
    <DrawerScrim onClose={onClose} title="Share with external viewer">
      {justCreated ? (
        <Section title="Token (shown once)">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 px-2.5 py-2 bg-amber-500/5 border border-amber-500/20">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
              <p className="text-xs font-normal tracking-[-0.07em] text-foreground leading-relaxed">
                The raw token is shown <strong>once</strong>. Copy it now — the
                server only stores the hash.
              </p>
            </div>
            <div>
              <label className="block text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-1">
                Public URL
              </label>
              <div className="flex items-center gap-1.5">
                <code className="flex-1 text-[11px] font-mono break-all bg-muted/60 px-2 py-1.5 text-foreground">
                  {justCreated.public_url}
                </code>
                <button
                  onClick={() => handleCopy(justCreated.public_url)}
                  className="p-1.5 border border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Copy URL"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
            <button
              onClick={() => setJustCreated(null)}
              className="w-full px-3 py-1.5 text-xs font-normal tracking-[-0.07em] border border-border hover:bg-muted transition-colors text-foreground"
            >
              Done — return to share list
            </button>
          </div>
        </Section>
      ) : (
        <>
          <Section title="New share">
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-1">
                  Audience
                </label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as ShareAudienceLabel)}
                  className="w-full px-2 py-1.5 border border-border bg-background text-sm font-normal tracking-[-0.07em] text-foreground focus:outline-none focus:border-foreground/40"
                >
                  {SHARE_AUDIENCES.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              <NumField
                label="Expires in (days)"
                value={expiresInDays}
                min={1}
                max={90}
                onChange={setExpiresInDays}
                width="w-24"
              />
              <div>
                <label className="block text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-1">
                  Invited label (optional)
                </label>
                <input
                  type="text"
                  value={invitedLabel}
                  onChange={(e) => setInvitedLabel(e.target.value)}
                  placeholder="e.g. Acme Corp counsel"
                  className="w-full px-2 py-1.5 border border-border bg-background text-sm font-normal tracking-[-0.07em] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/40"
                />
              </div>
              <Section title="Visible to viewer">
                {(
                  Object.entries(perms) as Array<[keyof ShareTokenPermissions, boolean]>
                ).map(([key, value]) => (
                  <Toggle
                    key={key}
                    label={key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    checked={value}
                    onChange={(next) => setPerms((p) => ({ ...p, [key]: next }))}
                  />
                ))}
              </Section>
              <button
                onClick={handleCreate}
                disabled={creating}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {creating && <Loader2 className="w-3 h-3 animate-spin" />}
                Generate share link
              </button>
            </div>
          </Section>
          <Section title="Active shares">
            {!shares ? (
              <p className="text-xs text-muted-foreground italic">Loading…</p>
            ) : shares.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No shares yet.</p>
            ) : (
              <ul className="space-y-2">
                {shares.map((s) => (
                  <li key={s.share_id} className="flex items-start gap-2 group">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-normal tracking-[-0.07em] text-foreground">
                        {s.audience_label.replace(/_/g, ' ')}
                        {s.invited_label && (
                          <span className="text-muted-foreground/70"> · {s.invited_label}</span>
                        )}
                      </p>
                      <p className="text-[10px] font-normal tracking-[-0.07em] text-muted-foreground/70 mt-0.5">
                        {s.revoked_at
                          ? `Revoked ${formatRelativeTime(s.revoked_at)}`
                          : `Expires ${formatRelativeTime(s.expires_at)}`}
                      </p>
                    </div>
                    {!s.revoked_at && (
                      <button
                        onClick={() => handleRevoke(s.share_id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                        aria-label="Revoke share"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
    </DrawerScrim>
  );
}

// =============================================================================
// ADD OWNER MODAL (Phase I D)
// =============================================================================

function AddOwnerModal({ matterId, onClose }: { matterId: string; onClose: () => void }) {
  const agents = useAgentsStore((s) => s.agents);
  const addMatterOwner = useMattersStore((s) => s.addMatterOwner);
  const ownersFromStore = useMattersStore((s) => s.ownersById[matterId]);
  const enabledAgents = useMemo(() => {
    const owners = ownersFromStore ?? [];
    return Array.from(agents.values()).filter(
      (a) => a.status !== 'maintenance' && !owners.some((o) => o.agent_id === a.agent_id),
    );
  }, [agents, ownersFromStore]);
  const [agentId, setAgentId] = useState(enabledAgents[0]?.agent_id ?? '');
  const [role, setRole] = useState<AddOwnerRequest['role']>('co-owner');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleAdd = async () => {
    if (!agentId) return;
    setBusy(true);
    try {
      await addMatterOwner(matterId, { agent_id: agentId, role });
      notify.success('Owner added');
      onClose();
    } catch {
      notify.error('Could not add owner');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DrawerScrim onClose={onClose} title="Add owner" narrow>
      <Section title="Agent">
        <select
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          className="w-full px-2 py-1.5 border border-border bg-background text-sm font-normal tracking-[-0.07em] text-foreground focus:outline-none focus:border-foreground/40"
        >
          {enabledAgents.length === 0 && <option value="">All agents already on this engagement</option>}
          {enabledAgents.map((a) => (
            <option key={a.agent_id} value={a.agent_id}>
              {a.name}
            </option>
          ))}
        </select>
      </Section>
      <Section title="Role">
        <div className="flex items-center gap-1.5">
          {(['co-owner', 'observer'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={cn(
                'flex-1 px-2 py-1 text-xs font-normal tracking-[-0.07em] rounded transition-colors',
                role === r
                  ? 'bg-foreground text-background'
                  : 'bg-muted text-muted-foreground hover:bg-foreground/10',
              )}
            >
              {ROLE_LABEL[r]}
            </button>
          ))}
        </div>
      </Section>
      <button
        onClick={handleAdd}
        disabled={busy || !agentId}
        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 transition-opacity disabled:opacity-60"
      >
        {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
        Add owner
      </button>
    </DrawerScrim>
  );
}

// =============================================================================
// PRIMITIVES
// =============================================================================

function DrawerScrim({
  onClose,
  title,
  narrow,
  children,
}: {
  onClose: () => void;
  title: string;
  narrow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden>
      <aside
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'fixed right-0 top-[52px] bottom-0 flex flex-col bg-popover border-l border-border shadow-xl animate-[fadeSlideIn_280ms_cubic-bezier(0.16,1,0.3,1)]',
          narrow ? 'w-full sm:w-[360px]' : 'w-full sm:w-[440px]',
        )}
        role="dialog"
        aria-label={title}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
          <h2 className="text-sm font-normal tracking-[-0.07em] uppercase text-muted-foreground">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded transition-colors hover:bg-muted text-muted-foreground hover:text-foreground"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-5">{children}</div>
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-2">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="w-full flex items-start gap-3 text-left py-1.5"
    >
      <span
        aria-hidden
        className={cn(
          'relative inline-flex w-7 h-4 rounded-full flex-shrink-0 mt-0.5 transition-colors',
          checked ? 'bg-foreground' : 'bg-muted',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 w-3 h-3 rounded-full bg-background transition-transform',
            checked ? 'translate-x-3.5' : 'translate-x-0.5',
          )}
        />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-xs font-normal tracking-[-0.07em] text-foreground">
          {label}
        </span>
        {description && (
          <span className="block text-[10px] font-normal tracking-[-0.07em] text-muted-foreground mt-0.5 leading-relaxed">
            {description}
          </span>
        )}
      </span>
    </button>
  );
}

function NumField({
  label,
  value,
  min,
  max,
  onChange,
  width,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  width?: string;
}) {
  return (
    <div>
      <label className="block text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground mb-1">
        {label}
      </label>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) =>
          onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))
        }
        className={cn(
          'px-2 py-1.5 border border-border bg-background text-sm font-normal tracking-[-0.07em] text-foreground focus:outline-none focus:border-foreground/40',
          width ?? 'w-full',
        )}
      />
    </div>
  );
}

export default ConversationInspector;
