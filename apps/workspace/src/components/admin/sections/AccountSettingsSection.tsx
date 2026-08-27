'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Loader2, Check, AlertTriangle, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/forms/select';
import { usersApi } from '@/lib/api';
import type { UserProfileResponse } from '@/lib/api';
import { useAuthStore, useUIStore } from '@/stores';
import {
  useDeletionStatus,
  useRequestDeletion,
  useCancelDeletion,
  useExportData,
} from '@/hooks/useGDPR';
import { notify } from '@/lib/notify';
import { ConfirmDeleteModal } from '@/components/ui/overlay/confirm-delete-modal';

// =============================================================================
// CONSTANTS
// =============================================================================

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Australia/Sydney',
  'Pacific/Auckland',
  'Africa/Johannesburg',
  'America/Sao_Paulo',
  'America/Toronto',
];

type ThemeOption = 'light' | 'dark' | 'system';

// =============================================================================
// COMPONENT
// =============================================================================

export default function AccountSettingsSection() {
  // Profile state
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [localFirstName, setLocalFirstName] = useState('');
  const [localLastName, setLocalLastName] = useState('');
  const [localUsername, setLocalUsername] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Preferences state — theme is owned by the UI store (which applies the
  // light/dark class to <html>); we just read + write it here.
  const theme = useUIStore((s) => s.theme);
  const setUITheme = useUIStore((s) => s.setTheme);
  const showThinking = useUIStore((s) => s.showThinking);
  const setShowThinking = useUIStore((s) => s.setShowThinking);
  // Once the user has manually changed theme this session, don't let a stale
  // backend response override their choice.
  const themeUserChangedRef = useRef(false);
  const [timezone, setTimezone] = useState('UTC');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // GDPR — Privacy & Data (v4 April 2026)
  const { data: deletionStatus } = useDeletionStatus();
  const requestDeletion = useRequestDeletion();
  const cancelDeletion = useCancelDeletion();
  const exportData = useExportData();
  const [showGdprDeleteConfirm, setShowGdprDeleteConfirm] = useState(false);

  const handleExportData = useCallback(async () => {
    try {
      await exportData.mutateAsync();
      notify.success('Your data export has been downloaded.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to export your data.',
      );
    }
  }, [exportData]);

  const handleRequestDeletion = useCallback(async () => {
    try {
      const res = await requestDeletion.mutateAsync();
      const purge = res.purge_date
        ? new Date(res.purge_date).toLocaleDateString()
        : 'in 30 days';
      notify.success(`Account scheduled for deletion on ${purge}.`);
      setShowGdprDeleteConfirm(false);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to schedule account deletion.',
      );
    }
  }, [requestDeletion]);

  const handleCancelDeletion = useCallback(async () => {
    try {
      await cancelDeletion.mutateAsync();
      notify.success('Account deletion cancelled.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to cancel deletion.',
      );
    }
  }, [cancelDeletion]);

  // Derived
  const hasProfileChanges =
    profile !== null &&
    (localFirstName !== (profile.profile?.first_name ?? '') ||
      localLastName !== (profile.profile?.last_name ?? '') ||
      localUsername !== (profile.username ?? ''));

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  const toast = useCallback((msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  }, []);

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  // Hydrate immediately from auth store cache, then refresh from API
  const cachedUser = useAuthStore((s) => s.user);

  const applyProfile = useCallback((data: UserProfileResponse) => {
    setProfile(data);
    setLocalFirstName(typeof data.profile.first_name === 'string' ? data.profile.first_name : '');
    setLocalLastName(typeof data.profile.last_name === 'string' ? data.profile.last_name : '');
    setLocalUsername(data.username ?? '');
    setTimezone((data.profile as Record<string, unknown>)?.timezone as string ?? 'UTC');
    // Sync UI store from backend preference once per mount, but never override
    // a user's in-session selection (avoids a stale getMe() response from
    // clobbering a click that just happened).
    if (!themeUserChangedRef.current) {
      const savedTheme = (data.preferences?.theme as ThemeOption) ?? 'system';
      const current = useUIStore.getState().theme;
      if (savedTheme !== current) {
        useUIStore.getState().setTheme(savedTheme);
      }
    }
  }, []);

  useEffect(() => {
    // Instant hydration from auth store — no loading spinner
    if (cachedUser) {
      const synthetic: UserProfileResponse = {
        user_id: cachedUser.user_id,
        tenant_id: cachedUser.tenant_id,
        email: cachedUser.email,
        username: cachedUser.name,
        status: 'active',
        role: cachedUser.roles?.includes('super_admin')
          ? 'super_admin'
          : cachedUser.roles?.includes('admin')
            ? 'admin'
            : 'user',
        profile: {
          first_name: cachedUser.name?.split(' ')[0],
          last_name: cachedUser.name?.split(' ').slice(1).join(' '),
        },
        preferences: (cachedUser.preferences as unknown as Record<string, unknown>) ?? {},
        email_verified: true,
        created_at: cachedUser.created_at,
        updated_at: cachedUser.created_at,
      };
      applyProfile(synthetic);
      setIsLoading(false);
    }

    // Then try API for fresh data (non-blocking)
    usersApi.getMe()
      .then((data) => {
        applyProfile(data);
      })
      .catch(() => {
        // API failed — keep the cached data, no error shown
        if (!cachedUser) {
          console.warn('[Settings] Could not load profile from API');
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [cachedUser, applyProfile]);

  // ---------------------------------------------------------------------------
  // Profile handlers
  // ---------------------------------------------------------------------------

  const handleSaveProfile = useCallback(async () => {
    setIsSaving(true);
    try {
      const updated = await usersApi.updateMe({
        username: localUsername || undefined,
        profile: {
          first_name: localFirstName,
          last_name: localLastName,
        },
      });
      setProfile(updated);
      toast('Profile saved');
    } catch (err) {
      console.error('Failed to update profile', err);
    } finally {
      setIsSaving(false);
    }
  }, [localFirstName, localLastName, localUsername, toast]);

  // ---------------------------------------------------------------------------
  // Preferences handlers
  // ---------------------------------------------------------------------------

  const handleThemeChange = useCallback(
    async (newTheme: ThemeOption) => {
      // 2026-05-11 — capture the prior theme so a failed save can roll
      // the DOM back. Without this, the theme appears to apply, the
      // API call fails silently, the next session reverts to whatever
      // the server still has, and the user is left wondering why the
      // change "stuck for a while then unstuck."
      const priorTheme = (profile?.preferences as { theme?: ThemeOption } | undefined)?.theme;
      themeUserChangedRef.current = true;
      setUITheme(newTheme);
      try {
        await usersApi.updateMe({
          preferences: { ...(profile?.preferences ?? {}), theme: newTheme },
        });
      } catch (err) {
        console.error('Failed to save theme preference', err);
        // Roll back the optimistic DOM update to the prior value (or
        // the system default if no prior preference existed).
        if (priorTheme) {
          setUITheme(priorTheme);
        }
        notify.error(
          'Could not save theme preference. The change was reverted; '
            + 'please try again in a moment.',
        );
      }
    },
    [profile, setUITheme]
  );

  const handleTimezoneChange = useCallback(
    async (tz: string) => {
      // Same rollback pattern as theme — preserve the prior value
      // before the optimistic local update so a save failure restores
      // it. Otherwise the dropdown shows the new value but the
      // backend never accepted it.
      const priorTimezone = timezone;
      setTimezone(tz);
      try {
        await usersApi.updateMe({
          profile: {
            first_name: profile?.profile?.first_name,
            last_name: profile?.profile?.last_name,
            timezone: tz,
          },
        });
      } catch (err) {
        console.error('Failed to save timezone', err);
        setTimezone(priorTimezone);
        notify.error(
          'Could not save timezone. The change was reverted; '
            + 'please try again in a moment.',
        );
      }
    },
    [profile, timezone]
  );

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (isLoading || !profile) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-1">
      {/* Description */}
      <p className="text-sm font-normal tracking-[-0.025em] mb-6 text-muted-foreground">
        Profile, preferences, and security
      </p>

      {/* Toast */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 bg-foreground text-background rounded-md text-xs font-normal tracking-[-0.025em] shadow-lg"
        >
          <Check className="w-3.5 h-3.5" />
          {toastMessage}
        </motion.div>
      )}

      {/* ================================================================= */}
      {/* PROFILE */}
      {/* ================================================================= */}
      <div className="border border-border/40 bg-card p-6 space-y-4">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Profile
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              First name
            </label>
            <input
              type="text"
              value={localFirstName}
              onChange={(e) => setLocalFirstName(e.target.value)}
              placeholder="First name"
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div>
            <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Last name
            </label>
            <input
              type="text"
              value={localLastName}
              onChange={(e) => setLocalLastName(e.target.value)}
              placeholder="Last name"
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Username
          </label>
          <input
            type="text"
            value={localUsername}
            onChange={(e) => setLocalUsername(e.target.value)}
            placeholder="Username"
            className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:border-foreground focus:outline-none focus:ring-0 font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Email
          </label>
          <p className="py-2 text-sm font-normal tracking-[-0.025em] text-muted-foreground border-b border-border">
            {profile.email}
          </p>
        </div>

        {hasProfileChanges && (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleSaveProfile}
              disabled={isSaving}
              className={cn(
                'ui-control-copy px-4 py-2    bg-foreground text-background hover:bg-foreground/90 rounded-md',
                isSaving && 'opacity-50 cursor-not-allowed'
              )}
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Saving...
                </span>
              ) : (
                'Save Profile'
              )}
            </button>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* PREFERENCES */}
      {/* ================================================================= */}
      <div className="border border-border/40 bg-card p-6 space-y-4">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Preferences
        </p>

        {/* Theme toggle */}
        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Theme
          </label>
          <div className="flex items-center gap-1 mt-2 p-0.5 border border-border rounded-md w-fit">
            {(['light', 'dark', 'system'] as ThemeOption[]).map((opt) => (
              <button
                key={opt}
                onClick={() => handleThemeChange(opt)}
                className={cn(
                  'ui-control-copy px-3 py-1.5    rounded transition-colors capitalize',
                  theme === opt
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Show reasoning toggle (May 2026) — when off, the backend
            suppresses thinking-block frames in the SSE stream. The
            "[Agent] is thinking…" presence indicator still renders
            between message_start and the first text delta. */}
        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            Working details
          </label>
          <div className="flex items-center gap-1 mt-2 p-0.5 border border-border rounded-md w-fit">
            {(
              [
                { value: true, label: 'Show' },
                { value: false, label: 'Hide' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.label}
                onClick={() => setShowThinking(opt.value)}
                className={cn(
                  'ui-control-copy px-3 py-1.5    rounded transition-colors',
                  showThinking === opt.value
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] font-normal tracking-[-0.025em] text-muted-foreground/70 max-w-md">
            Show or hide Cyrenza&apos;s working details while it prepares a response. Progress remains visible either way.
          </p>
        </div>

        {/* Timezone */}
        <div>
          <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-1 block">
            Timezone
          </label>
          <Select value={timezone} onValueChange={handleTimezoneChange}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COMMON_TIMEZONES.map((tz) => (
                <SelectItem key={tz} value={tz}>
                  {tz.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border border-border/40 bg-card p-6">
        <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Sign-in security
        </p>
        <p className="mt-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground">
          Passwords, single sign-on and multi-factor authentication are managed
          by your firm&apos;s identity provider.
        </p>
      </div>

      {/* ================================================================= */}
      {/* PRIVACY & DATA (GDPR) */}
      {/* ================================================================= */}
      <div className="border border-border/40 bg-card p-6 space-y-4">
        <div>
          <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Privacy and data
          </p>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            Export your data or request account deletion under GDPR.
          </p>
        </div>

        {/* Pending deletion banner */}
        {deletionStatus?.status === 'deletion_pending' && (
          <div className="flex items-start gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-normal tracking-[-0.025em] text-amber-900 dark:text-amber-200">
                Account deletion scheduled
              </p>
              <p className="text-xs font-normal tracking-[-0.025em] text-amber-900/80 dark:text-amber-200/80 mt-0.5">
                Your account and all data will be permanently deleted on{' '}
                {deletionStatus.purge_date
                  ? new Date(deletionStatus.purge_date).toLocaleDateString()
                  : 'the scheduled date'}
                . Cancel below to keep your account.
              </p>
            </div>
          </div>
        )}

        {/* Export data */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-normal tracking-[-0.025em] text-foreground">
              Export your data
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
              Download a ZIP with your profile, conversations, saved context, and Vault metadata.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportData}
            disabled={exportData.isPending}
            className={cn(
              'ui-control-copy inline-flex items-center gap-1.5 px-4 py-2    bg-foreground text-background hover:bg-foreground/90 rounded-md',
              exportData.isPending && 'opacity-50 cursor-not-allowed',
            )}
          >
            {exportData.isPending ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Download className="w-3 h-3" />
            )}
            Download my data
          </button>
        </div>

        {/* Account deletion (GDPR — 30 day grace period) */}
        <div className="flex items-center justify-between gap-4 pt-3 border-t border-border">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-normal tracking-[-0.025em] text-foreground">
              {deletionStatus?.status === 'deletion_pending'
                ? 'Deletion pending'
                : 'Request account deletion'}
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
              {deletionStatus?.status === 'deletion_pending'
                ? 'Cancel to stop the scheduled purge.'
                : 'Schedule permanent deletion of your account after a 30-day grace period.'}
            </p>
          </div>
          {deletionStatus?.status === 'deletion_pending' ? (
            <button
              type="button"
              onClick={handleCancelDeletion}
              disabled={cancelDeletion.isPending}
              className={cn(
                'ui-control-copy inline-flex items-center gap-1.5 px-4 py-2    border border-border text-foreground hover:bg-accent rounded-md',
                cancelDeletion.isPending && 'opacity-50 cursor-not-allowed',
              )}
            >
              {cancelDeletion.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
              Cancel deletion
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGdprDeleteConfirm(true)}
              className="ui-control-copy px-4 py-2    text-red-500 hover:text-red-600 border border-red-200 dark:border-red-900/30 rounded-md"
            >
              Delete my account
            </button>
          )}
        </div>
      </div>

      {/* GDPR — confirm account deletion (v4 April 2026) */}
      <ConfirmDeleteModal
        isOpen={showGdprDeleteConfirm}
        onClose={() => setShowGdprDeleteConfirm(false)}
        onConfirm={handleRequestDeletion}
        title="Delete your account?"
        description="Your account will be scheduled for permanent deletion after a 30-day grace period. You can cancel from this page at any time during the grace period."
        itemName={profile.email}
        confirmLabel="Schedule deletion"
        isLoading={requestDeletion.isPending}
      />
    </div>
  );
}
