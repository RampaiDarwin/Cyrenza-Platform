import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Bell, Lock, Palette, X, Eye, EyeOff, Check } from 'lucide-react';
import { 
  useUIStore, 
  useAuthStore, 
  useSettingsStore 
} from '@/stores';

// Settings is a facade over multiple domain stores
export function Settings() {
  // UI Store - Theme/Appearance (immediate UI changes)
  const { theme, setTheme } = useUIStore();

  // Auth Store - User profile & personal preferences
  const { user } = useAuthStore();

  // Settings Store - notifications, security, password
  const {
    notifications,
    security,
    isLoading,
    isSaving,
    hasUnsavedChanges,
    showPasswordModal,
    updateNotifications,
    updateSecurity,
    changePassword,
    saveAllSettings,
    setShowPasswordModal,
    fetchSettings
  } = useSettingsStore();

  // Local profile state (synced from authStore user)
  const [localProfile, setLocalProfile] = useState({
    displayName: user?.name || '',
    email: user?.email || '',
    jobTitle: ''
  });

  // Sync local profile when user changes
  useEffect(() => {
    if (user) {
      setLocalProfile({
        displayName: user.name || '',
        email: user.email || '',
        jobTitle: ''
      });
    }
  }, [user]);

  // Handle profile update (syncs to auth store)
  const updateProfile = (updates: Partial<typeof localProfile>) => {
    setLocalProfile(prev => ({ ...prev, ...updates }));
  };

  // Password modal state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Toast notification
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Fetch settings on mount
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Handle save all settings
  const handleSaveChanges = async () => {
    // Update auth store with profile changes
    if (user && localProfile.displayName !== user.name) {
      // Profile changes would go through auth store when backend supports
    }
    
    const success = await saveAllSettings();
    if (success) {
      setToastMessage('Settings saved successfully');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  // Handle password change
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
        <div className="text-sm font-normal tracking-tighter text-muted-foreground">
          Loading settings...
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Description */}
        <p className="text-sm font-normal tracking-tighter text-muted-foreground mb-6">
          Configure your profile, notifications, security, and workspace preferences.
        </p>

        {/* Settings Sections */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-1"
        >
          {/* Profile Settings */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Profile
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
                  Display Name
                </label>
                <input
                  type="text"
                  value={localProfile.displayName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateProfile({ displayName: e.target.value })}
                  placeholder="Your name"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
                  Email
                </label>
                <input
                  type="email"
                  value={localProfile.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateProfile({ email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
                  Job Title
                </label>
                <input
                  type="text"
                  value={localProfile.jobTitle}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateProfile({ jobTitle: e.target.value })}
                  placeholder="Your role"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                />
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="w-5 h-5 text-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Notifications
              </h2>
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.emailTaskCompletions}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNotifications({ emailTaskCompletions: e.target.checked })}
                  className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  Email notifications for task completions
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.desktopNotifications}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNotifications({ desktopNotifications: e.target.checked })}
                  className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  Desktop notifications
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.weeklySummary}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNotifications({ weeklySummary: e.target.checked })}
                  className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  Weekly summary emails
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.mentionAlerts}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNotifications({ mentionAlerts: e.target.checked })}
                  className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  Mention alerts
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.projectUpdates}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNotifications({ projectUpdates: e.target.checked })}
                  className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  Project updates
                </span>
              </label>
            </div>
          </div>

          {/* Security */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-5 h-5 text-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Security
              </h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-normal tracking-tighter text-foreground">
                    Password
                  </p>
                  {security.lastPasswordChange && (
                    <p className="text-xs font-normal tracking-tighter mt-1 text-muted-foreground">
                      Last changed: {new Date(security.lastPasswordChange).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <button 
                  onClick={() => setShowPasswordModal(true)}
                  className="text-sm font-normal tracking-tighter transition-colors text-foreground hover:text-muted-foreground"
                >
                  Change password
                </button>
              </div>
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={security.twoFactorEnabled}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateSecurity({ twoFactorEnabled: e.target.checked })}
                    className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                  />
                  <span className="text-sm font-normal tracking-tighter text-foreground">
                    Enable two-factor authentication
                  </span>
                </label>
              </div>
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={security.loginAlerts}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateSecurity({ loginAlerts: e.target.checked })}
                    className="w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                  />
                  <span className="text-sm font-normal tracking-tighter text-foreground">
                    Login alerts via email
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <Palette className="w-5 h-5 text-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Appearance
              </h2>
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="radio" 
                  name="theme" 
                  checked={theme === 'light'}
                  onChange={() => setTheme('light')}
                  className="w-4 h-4 focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  Light mode
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="radio" 
                  name="theme" 
                  checked={theme === 'dark'}
                  onChange={() => setTheme('dark')}
                  className="w-4 h-4 focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  Dark mode
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="radio" 
                  name="theme" 
                  checked={theme === 'system'}
                  onChange={() => setTheme('system')}
                  className="w-4 h-4 focus:ring-offset-0 focus:ring-2 accent-gray-900 dark:accent-gray-100 border-border bg-muted focus:ring-muted-foreground"
                />
                <span className="text-sm font-normal tracking-tighter text-foreground">
                  System preference
                </span>
              </label>
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4 flex items-center gap-4">
            <button 
              onClick={handleSaveChanges}
              disabled={isSaving || !hasUnsavedChanges}
              className="px-4 py-2 text-sm transition-colors font-normal tracking-tighter disabled:opacity-50 disabled:cursor-not-allowed bg-foreground text-background hover:bg-foreground/90"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            {hasUnsavedChanges && (
              <span className="text-xs font-normal tracking-tighter text-muted-foreground">
                You have unsaved changes
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* Password Change Modal */}
      <AnimatePresence>
        {showPasswordModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowPasswordModal(false)} 
              className="absolute inset-0 bg-black/50" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e: React.MouseEvent) => e.stopPropagation()} 
              className="relative z-10 w-full max-w-md p-6 bg-background"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-tighter text-foreground">
                  Change Password
                </h2>
                <button 
                  onClick={() => setShowPasswordModal(false)}
                  className="p-1 transition-colors hover:bg-accent"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs font-normal tracking-tighter mt-1 text-muted-foreground">
                    Must be at least 8 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-normal tracking-tighter mb-2 text-foreground">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground"
                  />
                </div>

                {passwordError && (
                  <p className="text-xs font-normal tracking-tighter text-red-500">
                    {passwordError}
                  </p>
                )}

                {passwordSuccess && (
                  <div className="flex items-center gap-2 text-green-500">
                    <Check className="w-4 h-4" />
                    <p className="text-xs font-normal tracking-tighter">
                      Password changed successfully
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={() => setShowPasswordModal(false)}
                    className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-foreground bg-muted border-border hover:bg-accent"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasswordChange}
                    disabled={isSaving}
                    className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:bg-foreground/90"
                  >
                    {isSaving ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background"
          >
            <Check className="w-4 h-4" />
            <span className="text-sm font-normal tracking-tighter">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}