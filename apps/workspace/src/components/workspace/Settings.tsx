import { useState, useEffect } from 'react';
import { Check, X, Eye, EyeOff } from 'lucide-react';
import { useUIStore, useSettingsStore } from '@/stores';
import { useShallow } from '@/stores/utils';
import { SwitchWithLabel } from '@/components/ui/primitives/switch';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/forms/select';

const TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Kolkata',
  'Australia/Sydney',
  'Africa/Johannesburg',
  'Africa/Lagos',
  'Pacific/Auckland',
];

export function Settings() {
  const { theme, setTheme } = useUIStore(useShallow(s => ({ theme: s.theme, setTheme: s.setTheme })));

  const {
    firstName,
    lastName,
    email,
    avatarUrl,
    timezone,
    autoSaveMemory,
    isLoading,
    isSaving,
    hasUnsavedChanges,
    showPasswordModal,
    setField,
    setAutoSaveMemory,
    saveSettings,
    changePassword,
    setShowPasswordModal,
    clearPersonalMemory,
    deleteAccount,
    fetchSettings,
  } = useSettingsStore(useShallow(s => ({
    firstName: s.firstName, lastName: s.lastName, email: s.email, avatarUrl: s.avatarUrl,
    timezone: s.timezone, autoSaveMemory: s.autoSaveMemory, isLoading: s.isLoading,
    isSaving: s.isSaving, hasUnsavedChanges: s.hasUnsavedChanges, showPasswordModal: s.showPasswordModal,
    setField: s.setField, setAutoSaveMemory: s.setAutoSaveMemory, saveSettings: s.saveSettings,
    changePassword: s.changePassword, setShowPasswordModal: s.setShowPasswordModal,
    clearPersonalMemory: s.clearPersonalMemory, deleteAccount: s.deleteAccount, fetchSettings: s.fetchSettings,
  })));

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Confirm delete
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Confirm clear memory
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Password modal state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const showSuccess = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleSave = async () => {
    const success = await saveSettings();
    if (success) showSuccess('Settings saved');
  };

  const handleClearMemory = async () => {
    const success = await clearPersonalMemory();
    if (success) {
      setShowClearConfirm(false);
      showSuccess('Personal memory cleared');
    }
  };

  const handleDeleteAccount = async () => {
    const success = await deleteAccount();
    if (success) {
      setShowDeleteConfirm(false);
      showSuccess('Account deletion requested');
    }
  };

  const handlePasswordChange = async () => {
    setPasswordError('');
    setPasswordSuccess(false);

    if (!currentPassword) {
      setPasswordError('Please enter your current password');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    const success = await changePassword(currentPassword, newPassword);
    if (success) {
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordSuccess(false);
      }, 1500);
    } else {
      setPasswordError('Failed to change password. Please check your current password.');
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <div className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
          Loading settings...
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground mb-6">
          Manage your profile, preferences, and security.
        </p>

        <div className="space-y-1">
          {/* ── Profile ───────────────────────────────────────────────── */}
          <div className="p-6 border bg-card border-card">
            <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
              Profile
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setField('firstName', e.target.value)
                  }
                  placeholder="First name"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setField('lastName', e.target.value)
                  }
                  placeholder="Last name"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                  Email
                </label>
                <p className="py-2 text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                  {email || '—'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                  Avatar
                </label>
                <div className="flex items-center gap-3">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-normal">
                      {(firstName || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                    Managed by your identity provider
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                  Timezone
                </label>
                <Select value={timezone} onValueChange={(v) => setField('timezone', v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz} value={tz}>
                        {tz.replace(/_/g, ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                  Theme
                </label>
                <div className="flex gap-4">
                  {(['light', 'dark', 'system'] as const).map((t) => (
                    <label key={t} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="theme"
                        checked={theme === t}
                        onChange={() => setTheme(t)}
                        className="w-4 h-4 accent-gray-900 dark:accent-gray-100"
                      />
                      <span className="text-sm font-normal tracking-[-0.07em] text-foreground capitalize">
                        {t}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Memory ─────────────────────────────────────────────────── */}
          <div className="p-6 border bg-card border-card">
            <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
              Memory
            </h2>
            <div className="space-y-4">
              <SwitchWithLabel
                label="Allow agents to learn from my conversations"
                description="Agents will remember context from previous sessions"
                checked={autoSaveMemory}
                onCheckedChange={(checked) => setAutoSaveMemory(checked)}
                size="sm"
              />
              <div className="flex items-center justify-between">
                <p className="text-sm font-normal tracking-[-0.07em] text-foreground">
                  Clear personal memory
                </p>
                {!showClearConfirm ? (
                  <button
                    onClick={() => setShowClearConfirm(true)}
                    disabled={isSaving}
                    className="text-sm font-normal tracking-[-0.07em] transition-colors text-foreground hover:text-muted-foreground disabled:opacity-50"
                  >
                    Clear
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowClearConfirm(false)}
                      className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleClearMemory}
                      disabled={isSaving}
                      className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] transition-colors bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                    >
                      {isSaving ? 'Clearing...' : 'Confirm'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Security ──────────────────────────────────────────────── */}
          <div className="p-6 border bg-card border-card">
            <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground mb-4">
              Security
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-normal tracking-[-0.07em] text-foreground">
                  Password
                </p>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="text-sm font-normal tracking-[-0.07em] transition-colors text-foreground hover:text-muted-foreground"
                >
                  Change password
                </button>
              </div>
              <div className="pt-3 border-t border-border flex items-center justify-between">
                <div>
                  <p className="text-sm font-normal tracking-[-0.07em] text-red-500">
                    Delete account
                  </p>
                  <p className="text-xs font-normal tracking-[-0.07em] mt-0.5 text-muted-foreground">
                    Permanently delete your account and all data
                  </p>
                </div>
                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="text-sm font-normal tracking-[-0.07em] transition-colors text-red-500 hover:text-red-400"
                  >
                    Delete
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleDeleteAccount}
                      disabled={isSaving}
                      className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] transition-colors bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                    >
                      {isSaving ? 'Deleting...' : 'Confirm'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Save */}
          {hasUnsavedChanges && (
            <div className="flex items-center gap-3 pt-4">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-colors"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <span className="text-xs font-normal tracking-[-0.07em] text-muted-foreground">
                You have unsaved changes
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              onClick={() => setShowPasswordModal(false)}
              className="absolute inset-0 bg-black/50"
            />
            <div
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              className="relative z-10 w-full max-w-md p-6 bg-background border border-border"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-[-0.07em] text-foreground">
                  Change Password
                </h2>
                <button
                  onClick={() => setShowPasswordModal(false)}
                  className="p-1 transition-colors hover:bg-accent"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentPassword(e.target.value)}
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs font-normal tracking-[-0.07em] mt-1 text-muted-foreground">
                    Must be at least 8 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-normal tracking-[-0.07em] mb-2 text-foreground">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.07em] border-border focus:border-foreground text-foreground"
                  />
                </div>

                {passwordError && (
                  <p className="text-xs font-normal tracking-[-0.07em] text-red-500">
                    {passwordError}
                  </p>
                )}

                {passwordSuccess && (
                  <div className="flex items-center gap-2 text-green-500">
                    <Check className="w-4 h-4" />
                    <p className="text-xs font-normal tracking-[-0.07em]">
                      Password changed successfully
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={() => setShowPasswordModal(false)}
                    className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasswordChange}
                    disabled={isSaving}
                    className="px-3 py-1.5 text-sm font-normal tracking-[-0.07em] transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
                  >
                    {isSaving ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      {/* Toast */}
        {showToast && (
          <div
            className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background"
          >
            <Check className="w-4 h-4" />
            <span className="text-sm font-normal tracking-[-0.07em]">{toastMessage}</span>
          </div>
        )}
    </div>
  );
}
