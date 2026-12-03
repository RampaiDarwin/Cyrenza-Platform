'use client';

import { useState, useEffect, useCallback } from 'react';
import { CircleNotch as Loader2, Warning as AlertTriangle, DownloadSimple as Download } from '@phosphor-icons/react';
import { Input } from '@/components/ui/primitives/input';
import { Button } from '@/components/ui/primitives/button';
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
import { EditMenuDialog } from '@/components/ui/overlay/edit-menu-dialog';
import { EditListButton, SettingsFieldRow, WorkspaceListCard, WorkspaceListRow } from '@/components/ui/primitives/workspace-list';

// =============================================================================
// CONSTANTS
// =============================================================================

type ThemeOption = 'light' | 'dark' | 'system';

// =============================================================================
// COMPONENT
// =============================================================================

export default function AccountSettingsSection() {
  // Profile state
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [localFirstName, setLocalFirstName] = useState('');
  const [localLastName, setLocalLastName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editor, setEditor] = useState<'profile' | 'appearance' | 'privacy' | null>(null);
  const [draftTheme, setDraftTheme] = useState<ThemeOption>('system');
  const [editError, setEditError] = useState('');

  // Preferences state — theme is owned by the UI store (which applies the
  // light/dark class to <html>); we just read + write it here.
  const theme = useUIStore((s) => s.theme);
  const setUITheme = useUIStore((s) => s.setTheme);
  // Once the user has manually changed theme this session, don't let a stale
  // backend response override their choice.

  // GDPR — Privacy & Data (v4 April 2026)
  const deletionQuery = useDeletionStatus();
  const { data: deletionStatus } = deletionQuery;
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
      notify.success(res.message || 'Your account deletion request has been recorded.');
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
      localLastName !== (profile.profile?.last_name ?? ''));

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // Data fetching
  // ---------------------------------------------------------------------------

  const userId = useAuthStore((state) => state.user?.user_id);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [savingPreference, setSavingPreference] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    setProfile(null);
    setEditor(null);
    void usersApi.getMe().then((data) => {
      if (cancelled) return;
      setProfile(data);
      setLocalFirstName(typeof data.profile.first_name === 'string' ? data.profile.first_name : '');
      setLocalLastName(typeof data.profile.last_name === 'string' ? data.profile.last_name : '');
      const savedTheme = data.preferences.theme;
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') setUITheme(savedTheme);
    }).catch((error) => {
      if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Could not load your profile.');
    }).finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, [userId, loadAttempt, setUITheme]);

  // ---------------------------------------------------------------------------
  // Profile handlers
  // ---------------------------------------------------------------------------

  const handleSaveProfile = useCallback(async () => {
    setEditError('');
    setIsSaving(true);
    try {
      const updated = await usersApi.updateMe({
        profile: {
          first_name: localFirstName,
          last_name: localLastName,
        },
      });
      setProfile(updated);
      const current = useAuthStore.getState().user;
      if (current?.user_id === updated.user_id) useAuthStore.getState().setUser({
        ...current, name: [updated.profile.first_name, updated.profile.last_name].filter(Boolean).join(' ') || current.name,
      });
      notify.success('Profile saved');
      setEditor(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not save your profile. Your changes are still here.';
      setEditError(message);
      notify.error(message);
    } finally {
      setIsSaving(false);
    }
  }, [localFirstName, localLastName]);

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
      const priorTheme = theme;
      setSavingPreference(true);
      setUITheme(newTheme);
      try {
        const updated = await usersApi.updateMe({ preferences: { theme: newTheme } });
        setProfile(updated);
        setEditor(null);
      } catch (err) {
        console.error('Failed to save theme preference', err);
        // Roll back the optimistic DOM update to the prior value (or
        // the system default if no prior preference existed).
        setUITheme(priorTheme);
        setEditError('Could not save theme preference. Please try again.');
        notify.error(
          'Could not save theme preference. The change was reverted; '
            + 'please try again in a moment.',
        );
      } finally {
        setSavingPreference(false);
      }
    },
    [theme, setUITheme]
  );

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (loadError) return (
    <div role="alert" className="w-full min-h-[320px] border border-border/40 bg-card p-6 text-sm text-muted-foreground">
      <p>Could not load your profile. {loadError}</p>
      <Button type="button" size="sm" className="mt-4" onClick={() => setLoadAttempt((value) => value + 1)}>Try again</Button>
    </div>
  );
  if (isLoading || !profile) {
    return (
      <div role="status" aria-label="Loading account settings" className="flex w-full min-h-[320px] items-center justify-center border border-border/40 bg-card">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  const busy = isSaving || savingPreference || exportData.isPending || cancelDeletion.isPending;
  const openEditor = (next: 'profile' | 'appearance' | 'privacy') => {
    setLocalFirstName(typeof profile.profile.first_name === 'string' ? profile.profile.first_name : '');
    setLocalLastName(typeof profile.profile.last_name === 'string' ? profile.profile.last_name : '');
    setDraftTheme(theme);
    setEditError('');
    setEditor(next);
  };
  const professionalName = [profile.profile.first_name, profile.profile.last_name].filter(Boolean).join(' ') || 'Name not set';
  return (
    <div className="w-full min-h-[320px]">
      <WorkspaceListCard label="Account settings" className="min-h-[320px]">
        <WorkspaceListRow title="Name" detail={professionalName}
          action={<EditListButton label="Edit profile" onClick={() => openEditor('profile')} />} />
        <WorkspaceListRow title="Email" detail={profile.email} />
        <WorkspaceListRow title="Theme" detail={theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light'}
          action={<EditListButton label="Edit appearance" onClick={() => openEditor('appearance')} />} />
        <WorkspaceListRow title="Sign-in" detail="Sign-in methods are managed through your firm’s identity setup." />
        <WorkspaceListRow title="Privacy and data" detail={<>
          {deletionStatus?.status === 'deletion_pending'
            ? 'Account deletion scheduled. Required firm records may delay deletion.'
            : 'Export your account data or review account deletion.'}
          {deletionQuery.isError && <p role="alert" className="mt-1">Could not check your deletion request. <button type="button" className="underline" onClick={() => void deletionQuery.refetch()}>Try again</button></p>}
          {!deletionStatus && !deletionQuery.isError && <p role="status" className="mt-1">Checking account status…</p>}
          {profile.role === 'owner' && <p className="mt-1">Firm ownership must be transferred before this account can request deletion.</p>}
        </>} action={<EditListButton label="Edit privacy and data" onClick={() => openEditor('privacy')} />} />
      </WorkspaceListCard>

      <EditMenuDialog open={editor !== null} onClose={() => setEditor(null)} busy={Boolean(busy)}
        title={editor === 'profile' ? 'Edit profile' : editor === 'appearance' ? 'Edit appearance' : 'Privacy and data'}
        description={editor === 'profile' ? 'Update the name shown in the workspace.' : editor === 'appearance' ? 'Choose how the workspace appears.' : 'Your private account data and deletion options.'}>

      {/* ================================================================= */}
      {/* PROFILE */}
      {/* ================================================================= */}
      {editor === 'profile' && <section className="space-y-4">

        <div className="workspace-edit-fields">
          <SettingsFieldRow label="First name" htmlFor="settings-first-name">
            <Input
              id="settings-first-name"
              type="text"
              value={localFirstName}
              aria-label="First name"
              disabled={isSaving}
              onChange={(e) => setLocalFirstName(e.target.value)}
              placeholder="First name"
              className="h-9 border-0 bg-muted shadow-none"
            />
          </SettingsFieldRow>
          <SettingsFieldRow label="Last name" htmlFor="settings-last-name">
            <Input
              id="settings-last-name"
              type="text"
              value={localLastName}
              aria-label="Last name"
              disabled={isSaving}
              onChange={(e) => setLocalLastName(e.target.value)}
              placeholder="Last name"
              className="h-9 border-0 bg-muted shadow-none"
            />
          </SettingsFieldRow>
          <SettingsFieldRow label="Email" htmlFor="settings-email">
            <Input id="settings-email" aria-label="Email" readOnly type="email" value={profile.email} className="h-9 border-0 bg-muted shadow-none text-muted-foreground" />
          </SettingsFieldRow>
        </div>

        <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setEditor(null)}>Cancel</Button>
            <Button
              onClick={handleSaveProfile}
              size="sm"
              disabled={!hasProfileChanges || isSaving || savingPreference}
            >
              {isSaving ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Saving...
                </span>
              ) : (
                'Save Profile'
              )}
            </Button>
        </div>
      </section>}

      {/* ================================================================= */}
      {/* PREFERENCES */}
      {/* ================================================================= */}
      {editor === 'appearance' && <section className="space-y-4">

        {/* Theme toggle */}
        <fieldset>
          <legend className="sr-only">
            Theme
          </legend>
          <SettingsFieldRow label="Theme">
          <div className="inline-flex h-8 items-center justify-center gap-0.5 rounded-md bg-muted/70 p-0.5 text-muted-foreground">
            {(['light', 'dark', 'system'] as ThemeOption[]).map((opt) => (
              <button
                type="button"
                key={opt}
                onClick={() => setDraftTheme(opt)}
                aria-pressed={draftTheme === opt}
                disabled={savingPreference || isSaving}
                className={`ui-control-copy h-7 min-h-0 transform-none rounded-sm px-2 py-0 capitalize shadow-none transition-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-border focus-visible:ring-offset-0 active:transform-none ${draftTheme === opt ? 'bg-background text-foreground' : 'text-muted-foreground'}`}
              >
                {opt}
              </button>
            ))}
          </div>
          </SettingsFieldRow>
        </fieldset>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setEditor(null)}>Cancel</Button>
          <Button type="button" size="sm" disabled={busy || draftTheme === theme} onClick={() => { setEditError(''); void handleThemeChange(draftTheme); }}>{savingPreference ? 'Saving…' : 'Save changes'}</Button>
        </div>
      </section>}

      {/* ================================================================= */}
      {/* PRIVACY & DATA (GDPR) */}
      {/* ================================================================= */}
      {editor === 'privacy' && <section className="space-y-4">
        <p className="text-sm leading-6 text-muted-foreground">Required firm records may be retained.</p>

        {/* Pending deletion banner */}
        {deletionStatus?.status === 'deletion_pending' && (
          <div className="flex items-start gap-2 rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-normal tracking-[-0.025em] text-amber-900 dark:text-amber-200">
                Account deletion scheduled
              </p>
              <p className="text-xs font-normal tracking-[-0.025em] text-amber-900/80 dark:text-amber-200/80 mt-0.5">
                Your request is scheduled for processing{' '}
                {deletionStatus.purge_date
                  ? `on ${new Date(deletionStatus.purge_date).toLocaleDateString()}`
                  : 'after the waiting period'}
                . Required firm records may delay deletion. You can cancel before cleanup begins.
              </p>
            </div>
          </div>
        )}

        {/* Export data */}
        <WorkspaceListCard label="Privacy options">
        <WorkspaceListRow title="Data export" detail="Download a ZIP with your profile, conversations, saved context, and Vault metadata." action={
          <Button
            type="button"
            size="sm"
            onClick={handleExportData}
            disabled={exportData.isPending}
            className="gap-1.5"
          >
            {exportData.isPending ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Download className="w-3 h-3" />
            )}
            Download my data
          </Button>
        } />

        {/* Account deletion (GDPR — 30 day grace period) */}
        <WorkspaceListRow title={deletionStatus?.status === 'deletion_pending' ? 'Deletion pending' : 'Account deletion'} detail={<>
            <p>
              {deletionStatus?.status === 'deletion_pending'
                ? 'Cancel to stop the scheduled purge.'
                : 'Request deletion after the waiting period. Required firm records are handled separately.'}
            </p>
          {profile.role === 'owner' ? (
            <p className="mt-2 text-muted-foreground">
              Firm ownership must be transferred before this account can request deletion.
            </p>
          ) : deletionQuery.isError ? (
            <p role="alert" className="mt-2 text-muted-foreground">
              Could not check your deletion request.{' '}
              <button type="button" className="underline" onClick={() => void deletionQuery.refetch()}>Try again</button>
            </p>
          ) : !deletionStatus ? (
            <p role="status" className="mt-2 text-muted-foreground">Checking account status…</p>
          ) : null}
          </>} action={profile.role === 'owner' || deletionQuery.isError || !deletionStatus ? undefined : deletionStatus.status === 'deletion_pending' ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCancelDeletion}
              disabled={cancelDeletion.isPending}
              className="gap-1.5"
            >
              {cancelDeletion.isPending && <Loader2 className="w-3 h-3 animate-spin" />}
              Cancel deletion
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => { setEditor(null); setShowGdprDeleteConfirm(true); }}
              className="border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
            >
              Delete my account
            </Button>
          )} />
        </WorkspaceListCard>
        <div className="flex justify-end pt-2"><Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setEditor(null)}>Close</Button></div>
      </section>}
      {editError && <p role="alert" className="text-sm text-destructive">{editError}</p>}
      </EditMenuDialog>

      {/* GDPR — confirm account deletion (v4 April 2026) */}
      <ConfirmDeleteModal
        isOpen={showGdprDeleteConfirm}
        onClose={() => setShowGdprDeleteConfirm(false)}
        onConfirm={handleRequestDeletion}
        title="Delete your account?"
        description="This requests account deletion after the waiting period. Required firm records may be retained or delay cleanup. You can cancel before cleanup begins."
        itemName={profile.email}
        confirmLabel="Schedule deletion"
        isLoading={requestDeletion.isPending}
        closeOnConfirm={false}
      />
    </div>
  );
}
