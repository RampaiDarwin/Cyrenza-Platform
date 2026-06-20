import { useState, useEffect, useMemo, useRef, useCallback, Fragment } from 'react';
import {
  Inbox,
  ArrowLeft,
  Bell,
  Plug,
  Pencil,
  RefreshCw,
  Mail,
  MessageSquare,
  Smartphone,
  Check,
  AlertCircle,
  Clock,
  Briefcase,
  AlertOctagon,
  ArrowRightLeft,
  Calendar,
  CheckCircle,
  PauseCircle,
} from 'lucide-react';
import { useBriefsStore } from '@/stores/briefs';
import { Switch } from '@/components/ui/primitives/switch';
import { Skeleton } from '@/components/ui/primitives/skeleton';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { notify } from '@/lib/notify';
import { formatRelativeTime } from '@/utils';
import type {
  Brief,
  BriefItem,
  BriefKind,
  BriefChannel,
  BriefTriggerKind,
} from '@/stores/briefs/types';

type View = 'inbox' | 'preferences';

const KIND_META: Record<
  BriefKind,
  { icon: typeof Bell; label: string; color: string }
> = {
  // Phase H.7 — operational items, top of the brief.
  failed_followon_promise: {
    icon: AlertOctagon,
    label: 'Failed promise',
    color: 'text-red-600 dark:text-red-400',
  },
  matter_reassignment_suggestion: {
    icon: ArrowRightLeft,
    label: 'Reassignment',
    color: 'text-amber-600 dark:text-amber-400',
  },
  watcher_firing: {
    icon: Bell,
    label: 'Watcher',
    color: 'text-amber-600 dark:text-amber-400',
  },
  // Phase H Week 7 — async-loop result.
  matter_async_update: {
    icon: Briefcase,
    label: 'Matter update',
    color: 'text-foreground/70',
  },
  pov_supersession: {
    icon: RefreshCw,
    label: 'POV',
    color: 'text-violet-600 dark:text-violet-400',
  },
  connector_sync: {
    icon: Plug,
    label: 'Connector',
    color: 'text-sky-600 dark:text-sky-400',
  },
  artifact_edit: {
    icon: Pencil,
    label: 'Artifact',
    color: 'text-emerald-600 dark:text-emerald-400',
  },
};

/** KIND_META lookup with a safe fallback for any kind the backend may add. */
function getKindMeta(kind: BriefKind) {
  return KIND_META[kind] ?? { icon: Bell, label: String(kind), color: 'text-muted-foreground' };
}

const CHANNEL_ICON: Record<BriefChannel, typeof Mail> = {
  inapp: Smartphone,
  email: Mail,
  slack: MessageSquare,
};

const CHANNEL_LABEL: Record<BriefChannel, string> = {
  inapp: 'In-app',
  email: 'Email',
  slack: 'Slack',
};

/**
 * Classify a backend delivery_status value. The backend writes
 * `"sent"` | `"failed:<reason>"` | `"pending"`; older shapes used
 * `"delivered"`/`"skipped"` — tolerate both.
 */
function deliveryTone(status: string): 'ok' | 'failed' | 'pending' {
  if (status === 'sent' || status === 'delivered') return 'ok';
  if (status.startsWith('failed')) return 'failed';
  return 'pending';
}

/**
 * Per-event trigger icon. Set on `items[0].extra.trigger_kind` by the 2026-05
 * event-cadence backend. Falls back to the brief's `kind` icon (`KIND_META`)
 * when missing — pre-reframe daily-cron rows have no `extra.trigger_kind`.
 */
const TRIGGER_META: Record<
  BriefTriggerKind,
  { icon: typeof Bell; label: string; color: string }
> = {
  deadline_imminent: {
    icon: Calendar,
    label: 'Deadline approaching',
    color: 'text-red-600 dark:text-red-400',
  },
  watcher_fired: {
    icon: Bell,
    label: 'Watcher fired',
    color: 'text-amber-600 dark:text-amber-400',
  },
  matter_unblocked: {
    icon: CheckCircle,
    label: 'Matter unblocked',
    color: 'text-emerald-600 dark:text-emerald-400',
  },
  reviewer_blocking: {
    icon: AlertOctagon,
    label: 'Reviewer flagged',
    color: 'text-red-600 dark:text-red-400',
  },
};

export function Briefs() {
  const [view, setView] = useState<View>('inbox');
  const [showUnsubConfirm, setShowUnsubConfirm] = useState(false);

  const briefs = useBriefsStore((s) => s.briefs);
  const selectedBriefId = useBriefsStore((s) => s.selectedBriefId);
  const preferences = useBriefsStore((s) => s.preferences);
  const isLoadingList = useBriefsStore((s) => s.isLoadingList);
  const isLoadingPreferences = useBriefsStore((s) => s.isLoadingPreferences);
  const isSavingPreferences = useBriefsStore((s) => s.isSavingPreferences);
  const hasUnsavedPreferences = useBriefsStore((s) => s.hasUnsavedPreferences);

  const fetchBriefs = useBriefsStore((s) => s.fetchBriefs);
  const selectBrief = useBriefsStore((s) => s.selectBrief);
  const markOpened = useBriefsStore((s) => s.markOpened);
  const fetchPreferences = useBriefsStore((s) => s.fetchPreferences);
  const setPreferenceEnabled = useBriefsStore((s) => s.setPreferenceEnabled);
  const setPreferenceChannel = useBriefsStore((s) => s.setPreferenceChannel);
  const setPreferenceMaterialityFloor = useBriefsStore((s) => s.setPreferenceMaterialityFloor);
  const savePreferences = useBriefsStore((s) => s.savePreferences);
  const unsubscribe = useBriefsStore((s) => s.unsubscribe);

  useEffect(() => {
    fetchBriefs();
  }, [fetchBriefs]);

  useEffect(() => {
    if (view === 'preferences' && !preferences) {
      fetchPreferences();
    }
  }, [view, preferences, fetchPreferences]);

  const selectedBrief = useMemo(
    () => (selectedBriefId ? briefs.find((b) => b.id === selectedBriefId) ?? null : null),
    [selectedBriefId, briefs],
  );

  const handleSavePreferences = useCallback(async () => {
    const ok = await savePreferences();
    if (ok) notify.success('Preferences saved');
    else notify.error('Could not save preferences');
  }, [savePreferences]);

  const handleUnsubscribe = useCallback(async () => {
    const ok = await unsubscribe();
    // 2026-05 reframe — the same endpoint now reads as "Pause briefs"
    // because the daily cadence is gone; calling it stops event-triggered
    // pushes until the user re-enables them.
    if (ok) notify.success('Briefs paused');
    else notify.error('Could not pause briefs');
  }, [unsubscribe]);

  if (selectedBrief) {
    return (
      <BriefDetail
        brief={selectedBrief}
        onBack={() => selectBrief(null)}
        onOpened={markOpened}
      />
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Description */}
        <p className="text-sm font-normal tracking-[-0.07em] mb-6 text-muted-foreground">
          Proactive updates from your watchers, connectors, artifacts, and firm positions.
        </p>

        {/* Tabs */}
        <div className="flex items-center gap-0 border-b border-border mb-6">
          {[
            { id: 'inbox' as const, label: 'Inbox' },
            { id: 'preferences' as const, label: 'Preferences' },
          ].map((tab) => {
            const isActive = view === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setView(tab.id)}
                className={`px-3 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 rounded-none transition-colors ${
                  isActive
                    ? 'border-foreground text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {view === 'inbox' ? (
          <InboxList
            briefs={briefs}
            isLoading={isLoadingList}
            onSelect={selectBrief}
          />
        ) : (
          <PreferencesPanel
            preferences={preferences}
            isLoading={isLoadingPreferences}
            isSaving={isSavingPreferences}
            hasUnsavedChanges={hasUnsavedPreferences}
            onToggleEnabled={setPreferenceEnabled}
            onToggleChannel={setPreferenceChannel}
            onChangeMateriality={setPreferenceMaterialityFloor}
            onSave={handleSavePreferences}
            onOpenUnsubscribe={() => setShowUnsubConfirm(true)}
          />
        )}

        <ConfirmDeleteModal
          isOpen={showUnsubConfirm}
          onClose={() => setShowUnsubConfirm(false)}
          onConfirm={handleUnsubscribe}
          title="Pause briefs"
          description="You can re-enable any time from this panel. Cyrenza will resume sending briefs only when something material happens (deadline, watcher fire, blocked matter resolved, reviewer-flagged issue)."
          confirmLabel="Pause briefs"
          isLoading={isSavingPreferences}
        />
      </div>
    </div>
  );
}

// =============================================================================
// INBOX LIST
// =============================================================================

interface InboxListProps {
  briefs: Brief[];
  isLoading: boolean;
  onSelect: (briefId: string) => void;
}

function InboxList({ briefs, isLoading, onSelect }: InboxListProps) {
  // Event-cadence reframe (2026-05): the daily 06:00 UTC digest is gone.
  // Briefs fire on specific events — the calendar-day boundary loses meaning,
  // so the surface is a single flat list (newest first) with relative
  // timestamps already shown on each row.

  if (isLoading && briefs.length === 0) {
    return (
      <div className="space-y-1" aria-busy="true" aria-label="Loading briefs">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3 px-3 py-3">
            <Skeleton className="h-8 w-8 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (briefs.length === 0) {
    return (
      <div className="text-center py-20 border bg-card border-border">
        <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
          <Inbox className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
          No briefs yet
        </h3>
        <p className="text-sm font-normal tracking-[-0.07em] max-w-md mx-auto text-muted-foreground">
          Updates from your watchers, connectors, artifacts, and firm positions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {briefs.map((b) => (
        <BriefRow key={b.id} brief={b} onSelect={onSelect} />
      ))}
    </div>
  );
}

interface BriefRowProps {
  brief: Brief;
  onSelect: (briefId: string) => void;
}

function BriefRow({ brief, onSelect }: BriefRowProps) {
  const itemCount = brief.items?.length ?? 0;
  const isUnopened = !brief.opened_at;

  // Event-cadence reframe (2026-05): when the first item carries a
  // `trigger_kind`, render its dedicated icon — Calendar/Bell/CheckCircle/
  // AlertOctagon depending on the event. Legacy daily rows fall back to
  // the per-`kind` icon set used since 2026-04.
  const triggerKind = brief.items?.[0]?.extra?.trigger_kind as BriefTriggerKind | undefined;
  const triggerMeta = triggerKind ? TRIGGER_META[triggerKind] : null;
  const fallbackKinds = Array.from(new Set(brief.items?.map((i) => i.kind) ?? []));

  return (
    <button
      onClick={() => onSelect(brief.id)}
      className="w-full flex items-center gap-4 px-4 py-3 border border-border bg-card hover:bg-accent transition-colors text-left group"
    >
      {/* Unopened dot */}
      <div className="flex-shrink-0 w-2 flex items-center justify-center">
        {isUnopened && <div className="w-1.5 h-1.5 rounded-full bg-foreground" />}
      </div>

      {/* Trigger / kind icons */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {triggerMeta ? (
          <Tooltip content={triggerMeta.label}>
            <triggerMeta.icon className={`w-4 h-4 ${triggerMeta.color}`} />
          </Tooltip>
        ) : (
          fallbackKinds.slice(0, 3).map((kind) => {
            const meta = getKindMeta(kind);
            const Icon = meta.icon;
            return (
              <Tooltip key={kind} content={meta.label}>
                <Icon className={`w-4 h-4 ${meta.color}`} />
              </Tooltip>
            );
          })
        )}
      </div>

      {/* Title + count */}
      <div className="flex-1 min-w-0">
        <h3
          className={`text-sm tracking-[-0.07em] truncate ${
            isUnopened ? 'text-foreground font-medium' : 'text-foreground font-normal'
          }`}
        >
          {brief.headline}
        </h3>
        {brief.summary && (
          <p className="text-xs font-normal tracking-[-0.07em] truncate text-muted-foreground mt-0.5">
            {brief.summary}
          </p>
        )}
      </div>

      {/* Item count */}
      <div className="flex-shrink-0 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
        {itemCount} {itemCount === 1 ? 'item' : 'items'}
      </div>

      {/* Delivery channels */}
      <div className="flex-shrink-0 flex items-center gap-1.5">
        {Object.entries(brief.delivery_status ?? {}).map(([channel, status]) => {
          const Icon = CHANNEL_ICON[channel as BriefChannel] ?? Smartphone;
          const tone = deliveryTone(status);
          const colorClass =
            tone === 'ok'
              ? 'text-emerald-600 dark:text-emerald-400'
              : tone === 'failed'
                ? 'text-red-500'
                : 'text-muted-foreground/60';
          return (
            <Tooltip
              key={channel}
              content={`${CHANNEL_LABEL[channel as BriefChannel] ?? channel} — ${status}`}
            >
              <Icon className={`w-3.5 h-3.5 ${colorClass}`} />
            </Tooltip>
          );
        })}
      </div>

      {/* Materiality */}
      {typeof brief.materiality_score === 'number' && (
        <div className="flex-shrink-0 w-12 text-right text-xs font-normal tracking-[-0.07em] text-muted-foreground">
          {brief.materiality_score.toFixed(1)}
        </div>
      )}

      {/* Timestamp */}
      <div className="flex-shrink-0 w-24 text-right text-xs font-normal tracking-[-0.07em] text-muted-foreground">
        {formatRelativeTime(brief.generated_at)}
      </div>
    </button>
  );
}

// =============================================================================
// DETAIL VIEW
// =============================================================================

interface BriefDetailProps {
  brief: Brief;
  onBack: () => void;
  onOpened: (briefId: string) => Promise<void>;
}

function BriefDetail({ brief, onBack, onOpened }: BriefDetailProps) {
  // Guard against React 18 strict-mode double-mount firing /opened twice.
  const openedRef = useRef<string | null>(null);

  useEffect(() => {
    if (openedRef.current === brief.id) return;
    openedRef.current = brief.id;
    onOpened(brief.id);
  }, [brief.id, onOpened]);

  return (
    <div className="h-full overflow-y-auto overscroll-none transition-colors duration-200 bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Back button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to inbox
        </button>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-normal tracking-[-0.07em] text-foreground mb-2">
            {brief.headline}
          </h1>
          {brief.summary && (
            <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
              {brief.summary}
            </p>
          )}
          <div className="flex items-center gap-4 mt-3 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
            <span>{formatRelativeTime(brief.generated_at)}</span>
            {typeof brief.materiality_score === 'number' && (
              <span>Materiality {brief.materiality_score.toFixed(1)}</span>
            )}
          </div>
        </div>

        {/* Delivery status */}
        {brief.delivery_status && Object.keys(brief.delivery_status).length > 0 && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            {Object.entries(brief.delivery_status).map(([channel, status]) => {
              const Icon = CHANNEL_ICON[channel as BriefChannel] ?? Smartphone;
              const tone = deliveryTone(status);
              const StatusIcon =
                tone === 'ok' ? Check : tone === 'failed' ? AlertCircle : Clock;
              const statusClass =
                tone === 'ok'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : tone === 'failed'
                    ? 'text-red-500'
                    : 'text-muted-foreground';
              return (
                <span
                  key={channel}
                  className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-normal tracking-[-0.07em] border border-border bg-card text-muted-foreground"
                >
                  <Icon className="w-3 h-3" />
                  {CHANNEL_LABEL[channel as BriefChannel] ?? channel}
                  <StatusIcon className={`w-3 h-3 ${statusClass}`} />
                </span>
              );
            })}
          </div>
        )}

        {/* Items */}
        <div className="space-y-1">
          {(brief.items ?? []).map((item, idx) => (
            <BriefItemCard key={`${item.source_id}-${idx}`} item={item} />
          ))}
          {(!brief.items || brief.items.length === 0) && (
            <div className="text-center py-12 border bg-card border-border">
              <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                No items in this brief.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface BriefItemCardProps {
  item: BriefItem;
}

function BriefItemCard({ item }: BriefItemCardProps) {
  const meta = getKindMeta(item.kind);
  const Icon = meta.icon;

  const deltaLabel =
    item.delta === 'new' ? 'New' : item.delta === 'changed' ? 'Changed' : 'Resolved';
  const deltaClass =
    item.delta === 'new'
      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
      : item.delta === 'changed'
        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
        : 'bg-muted text-muted-foreground';

  return (
    <div className="p-4 border border-border bg-card">
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 mt-0.5 ${meta.color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground/70">
              {meta.label}
            </span>
            <span
              className={`px-1.5 py-0.5 text-[10px] font-normal tracking-[-0.07em] uppercase ${deltaClass}`}
            >
              {deltaLabel}
            </span>
          </div>
          <h3 className="text-sm font-normal tracking-[-0.07em] text-foreground mb-1">
            {item.title}
          </h3>
          <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
            {item.summary}
          </p>
          {item.citation && (
            <p className="text-xs font-mono tracking-[-0.02em] text-muted-foreground/70 mt-2">
              {item.citation}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// PREFERENCES PANEL
// =============================================================================

interface PreferencesPanelProps {
  preferences: ReturnType<typeof useBriefsStore.getState>['preferences'];
  isLoading: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  onToggleEnabled: (enabled: boolean) => void;
  onToggleChannel: (channel: BriefChannel, enabled: boolean) => void;
  onChangeMateriality: (floor: number) => void;
  onSave: () => void;
  onOpenUnsubscribe: () => void;
}

function PreferencesPanel({
  preferences,
  isLoading,
  isSaving,
  hasUnsavedChanges,
  onToggleEnabled,
  onToggleChannel,
  onChangeMateriality,
  onSave,
  onOpenUnsubscribe,
}: PreferencesPanelProps) {
  if (isLoading && !preferences) {
    return (
      <div className="space-y-1" aria-busy="true" aria-label="Loading preferences">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="p-6 border bg-card border-card">
            <div className="flex items-start justify-between gap-6">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-64" />
              </div>
              <Skeleton className="h-5 w-9 rounded-full shrink-0" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!preferences) {
    return (
      <div className="text-center py-20 border bg-card border-border">
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
          Preferences unavailable.
        </p>
      </div>
    );
  }

  const channels: BriefChannel[] = ['inapp', 'email', 'slack'];

  return (
    <div className="space-y-1">
      {/* Enabled toggle */}
      <div className="p-6 border bg-card border-card">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-1">
              Proactive briefs
            </h2>
            <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
              Receive materially-scored updates from your watchers, connectors, and firm positions.
            </p>
          </div>
          <Switch
            checked={preferences.enabled}
            onCheckedChange={onToggleEnabled}
          />
        </div>
      </div>

      {/* Channels */}
      <div className="p-6 border bg-card border-card">
        <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-1">
          Delivery channels
        </h2>
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground mb-4">
          Where you want briefs delivered.
        </p>
        <div className="space-y-3">
          {channels.map((channel) => {
            const Icon = CHANNEL_ICON[channel];
            const isComingSoon = channel === 'email' || channel === 'slack';
            const checked = preferences.channels.includes(channel);
            return (
              <div
                key={channel}
                className={`flex items-center justify-between gap-4 ${
                  isComingSoon ? 'opacity-50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-normal tracking-[-0.07em] text-foreground">
                    {CHANNEL_LABEL[channel]}
                  </span>
                  {isComingSoon && (
                    <span className="text-[10px] font-normal tracking-[-0.07em] uppercase text-muted-foreground/60">
                      Coming soon
                    </span>
                  )}
                </div>
                <Tooltip
                  content={
                    isComingSoon
                      ? 'Coming soon — delivery wiring pending'
                      : `Toggle ${CHANNEL_LABEL[channel]}`
                  }
                >
                  <Switch
                    checked={checked}
                    onCheckedChange={(enabled) => onToggleChannel(channel, enabled)}
                    disabled={isComingSoon || !preferences.enabled}
                  />
                </Tooltip>
              </div>
            );
          })}
        </div>
      </div>

      {/* Severity threshold (per-event) */}
      <div className="p-6 border bg-card border-card">
        <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-1">
          Severity threshold
        </h2>
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground mb-3 leading-relaxed">
          Set how loud something must be before Cyrenza pushes a brief.
          {' '}<strong className="font-semibold">5</strong> is the default —
          you'll see deadlines, high-confidence watcher firings, and reviewer-flagged
          issues, but not routine matter updates.
          {' '}<strong className="font-semibold">8+</strong> keeps you to deadlines and
          reviewer-blocking only.
          {' '}<strong className="font-semibold">2</strong> sends you nearly everything material.
        </p>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={preferences.materiality_floor}
            disabled={!preferences.enabled}
            onChange={(e) => onChangeMateriality(Number(e.target.value))}
            className="flex-1 accent-foreground disabled:opacity-50"
          />
          <span className="w-10 text-right text-sm font-normal tracking-[-0.07em] text-foreground tabular-nums">
            {preferences.materiality_floor}
          </span>
        </div>
        {/* Default severities by trigger kind — pinned reference so the user
            can connect the slider value back to what they'll actually see. */}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-normal tracking-[-0.07em]">
          {(
            [
              ['Deadline within 48h', 8],
              ['Reviewer flagged blocking', 7],
              ['High-confidence watcher firing', 7],
              ['Matter unblocked', 4],
            ] as const
          ).map(([label, sev]) => (
            <Fragment key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-right text-foreground tabular-nums">{sev}</dd>
            </Fragment>
          ))}
        </dl>
      </div>

      {/* Actions */}
      <div className="flex items-start justify-between gap-3 pt-4">
        <div className="flex flex-col items-start gap-1">
          {/* "Pause briefs" replaces the destructive "Unsubscribe" framing —
              under event-cadence the user is silencing high-signal pushes,
              not opting out of spam. Secondary visual weight. */}
          <button
            onClick={onOpenUnsubscribe}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-normal tracking-[-0.07em] border border-border hover:bg-muted transition-colors text-foreground"
          >
            <PauseCircle className="w-3.5 h-3.5" />
            Pause briefs
          </button>
          <p className="text-xs font-normal tracking-[-0.07em] text-muted-foreground leading-relaxed max-w-md">
            You can re-enable any time from this panel. Cyrenza will resume sending
            briefs only when something material happens (deadline, watcher fire,
            blocked matter resolved, reviewer-flagged issue).
          </p>
        </div>
        <div className="flex items-center gap-3">
          {hasUnsavedChanges && (
            <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
              Unsaved changes
            </span>
          )}
          <button
            onClick={onSave}
            disabled={!hasUnsavedChanges || isSaving}
            className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-colors"
          >
            {isSaving ? 'Saving...' : 'Save preferences'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Briefs;
