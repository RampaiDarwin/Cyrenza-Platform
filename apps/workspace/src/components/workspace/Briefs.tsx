import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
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
} from 'lucide-react';
import { useBriefsStore } from '@/stores/briefs';
import { Switch } from '@/components/ui/primitives/switch';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';
import { notify } from '@/lib/notify';
import { formatRelativeTime } from '@/utils';
import type {
  Brief,
  BriefItem,
  BriefKind,
  BriefChannel,
} from '@/stores/briefs/types';

type View = 'inbox' | 'preferences';

const KIND_META: Record<
  BriefKind,
  { icon: typeof Bell; label: string; color: string }
> = {
  watcher_firing: {
    icon: Bell,
    label: 'Watcher',
    color: 'text-amber-600 dark:text-amber-400',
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
  pov_supersession: {
    icon: RefreshCw,
    label: 'POV',
    color: 'text-violet-600 dark:text-violet-400',
  },
};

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
 * Group briefs by calendar day (user's local timezone).
 * Returns ordered [label, briefs[]] pairs, most-recent-day first.
 */
function groupByDay(briefs: Brief[]): Array<[string, Brief[]]> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 86400000;

  const groups = new Map<string, Brief[]>();
  const keyOrder: string[] = [];

  for (const b of briefs) {
    const d = new Date(b.created_at);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

    let label: string;
    if (dayStart === startOfToday) label = 'Today';
    else if (dayStart === startOfYesterday) label = 'Yesterday';
    else label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    if (!groups.has(label)) {
      groups.set(label, []);
      keyOrder.push(label);
    }
    groups.get(label)!.push(b);
  }

  return keyOrder.map((k) => [k, groups.get(k)!]);
}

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
    () => (selectedBriefId ? briefs.find((b) => b.brief_id === selectedBriefId) ?? null : null),
    [selectedBriefId, briefs],
  );

  const handleSavePreferences = useCallback(async () => {
    const ok = await savePreferences();
    if (ok) notify.success('Preferences saved');
    else notify.error('Could not save preferences');
  }, [savePreferences]);

  const handleUnsubscribe = useCallback(async () => {
    const ok = await unsubscribe();
    if (ok) notify.success('Unsubscribed from all briefs');
    else notify.error('Could not unsubscribe');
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
                className={`px-3 py-2 text-sm font-normal tracking-[-0.07em] border-b-2 transition-colors ${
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
          title="Unsubscribe from briefs"
          description="You won't receive any more proactive updates until you re-enable briefs."
          confirmLabel="Unsubscribe"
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
  const grouped = useMemo(() => groupByDay(briefs), [briefs]);

  if (isLoading && briefs.length === 0) {
    return (
      <div className="text-center py-20 border bg-card border-border">
        <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
          <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground animate-spin rounded-full" />
        </div>
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
          Loading briefs...
        </p>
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
    <div className="space-y-8">
      {grouped.map(([label, dayBriefs]) => (
        <div key={label}>
          <h2 className="text-xs font-normal tracking-[-0.07em] uppercase text-muted-foreground/70 mb-2">
            {label}
          </h2>
          <div className="space-y-1">
            {dayBriefs.map((b) => (
              <BriefRow key={b.brief_id} brief={b} onSelect={onSelect} />
            ))}
          </div>
        </div>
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
  const kinds = Array.from(new Set(brief.items?.map((i) => i.kind) ?? []));

  return (
    <button
      onClick={() => onSelect(brief.brief_id)}
      className="w-full flex items-center gap-4 px-4 py-3 border border-border bg-card hover:bg-accent transition-colors text-left group"
    >
      {/* Unopened dot */}
      <div className="flex-shrink-0 w-2 flex items-center justify-center">
        {isUnopened && <div className="w-1.5 h-1.5 rounded-full bg-foreground" />}
      </div>

      {/* Kind icons */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {kinds.slice(0, 3).map((kind) => {
          const meta = KIND_META[kind];
          const Icon = meta.icon;
          return (
            <Tooltip key={kind} content={meta.label}>
              <Icon className={`w-4 h-4 ${meta.color}`} />
            </Tooltip>
          );
        })}
      </div>

      {/* Title + count */}
      <div className="flex-1 min-w-0">
        <h3
          className={`text-sm tracking-[-0.07em] truncate ${
            isUnopened ? 'text-foreground font-medium' : 'text-foreground font-normal'
          }`}
        >
          {brief.title}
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
        {brief.delivery?.map((d) => {
          const Icon = CHANNEL_ICON[d.channel];
          const colorClass =
            d.status === 'delivered'
              ? 'text-emerald-600 dark:text-emerald-400'
              : d.status === 'failed'
                ? 'text-red-500'
                : 'text-muted-foreground/60';
          return (
            <Tooltip
              key={d.channel}
              content={`${CHANNEL_LABEL[d.channel]} — ${d.status}`}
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
        {formatRelativeTime(brief.created_at)}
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
    if (openedRef.current === brief.brief_id) return;
    openedRef.current = brief.brief_id;
    onOpened(brief.brief_id);
  }, [brief.brief_id, onOpened]);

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
            {brief.title}
          </h1>
          {brief.summary && (
            <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
              {brief.summary}
            </p>
          )}
          <div className="flex items-center gap-4 mt-3 text-xs font-normal tracking-[-0.07em] text-muted-foreground">
            <span>{formatRelativeTime(brief.created_at)}</span>
            {typeof brief.materiality_score === 'number' && (
              <span>Materiality {brief.materiality_score.toFixed(1)}</span>
            )}
          </div>
        </div>

        {/* Delivery status */}
        {brief.delivery && brief.delivery.length > 0 && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            {brief.delivery.map((d) => {
              const Icon = CHANNEL_ICON[d.channel];
              const StatusIcon =
                d.status === 'delivered'
                  ? Check
                  : d.status === 'failed'
                    ? AlertCircle
                    : Clock;
              const statusClass =
                d.status === 'delivered'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : d.status === 'failed'
                    ? 'text-red-500'
                    : 'text-muted-foreground';
              return (
                <span
                  key={d.channel}
                  className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-normal tracking-[-0.07em] border border-border bg-card text-muted-foreground"
                >
                  <Icon className="w-3 h-3" />
                  {CHANNEL_LABEL[d.channel]}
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
  const meta = KIND_META[item.kind];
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
      <div className="text-center py-20 border bg-card border-border">
        <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
          <div className="w-5 h-5 border-2 border-muted-foreground/30 border-t-foreground animate-spin rounded-full" />
        </div>
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
          Loading preferences...
        </p>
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
            const checked = preferences.channels[channel];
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

      {/* Materiality floor */}
      <div className="p-6 border bg-card border-card">
        <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-1">
          Materiality floor
        </h2>
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground mb-4">
          Only deliver briefs scoring at or above this threshold. Lower values mean more briefs.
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
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 pt-4">
        <button
          onClick={onOpenUnsubscribe}
          className="text-sm font-normal tracking-[-0.07em] text-red-500 hover:text-red-600 transition-colors"
        >
          Unsubscribe from all briefs
        </button>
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
