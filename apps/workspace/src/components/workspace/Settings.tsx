import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Bell, Lock, Palette, X, Eye, EyeOff, Check } from 'lucide-react';
import { useThemeStore } from '@/store/theme';
import { useSettingsStore } from '@/store/settings';

export function Settings() {
  const { theme, setTheme, resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  // Settings store
  const {
    profile,
    notifications,
    security,
    isLoading,
    isSaving,
    hasUnsavedChanges,
    showPasswordModal,
    updateProfile,
    updateNotifications,
    updateSecurity,
    changePassword,
    saveAllSettings,
    setShowPasswordModal,
    fetchSettings
  } = useSettingsStore();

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
      <div className={`h-full flex items-center justify-center ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
        <div className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Loading settings...
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-2xl font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Settings
          </h1>
          <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage your workspace preferences and account settings
          </p>
        </div>

        {/* Settings Sections */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-1"
        >
          {/* Profile Settings */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <User className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Profile
              </h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Display Name
                </label>
                <input
                  type="text"
                  value={profile.displayName}
                  onChange={(e) => updateProfile({ displayName: e.target.value })}
                  placeholder="Your name"
                  className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                    isDark 
                      ? 'border-[#3a3a3a] focus:border-gray-500 placeholder:text-gray-500 text-gray-100' 
                      : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400 text-gray-900'
                  }`}
                />
              </div>
              <div>
                <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Email
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => updateProfile({ email: e.target.value })}
                  placeholder="your@email.com"
                  className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                    isDark 
                      ? 'border-[#3a3a3a] focus:border-gray-500 placeholder:text-gray-500 text-gray-100' 
                      : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400 text-gray-900'
                  }`}
                />
              </div>
              <div>
                <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Job Title
                </label>
                <input
                  type="text"
                  value={profile.jobTitle || ''}
                  onChange={(e) => updateProfile({ jobTitle: e.target.value })}
                  placeholder="Your role"
                  className={`w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                    isDark 
                      ? 'border-[#3a3a3a] focus:border-gray-500 placeholder:text-gray-500 text-gray-100' 
                      : 'border-gray-200 focus:border-gray-900 placeholder:text-gray-400 text-gray-900'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Bell className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Notifications
              </h2>
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.emailTaskCompletions}
                  onChange={(e) => updateNotifications({ emailTaskCompletions: e.target.checked })}
                  className={`w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Email notifications for task completions
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.desktopNotifications}
                  onChange={(e) => updateNotifications({ desktopNotifications: e.target.checked })}
                  className={`w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Desktop notifications
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.weeklySummary}
                  onChange={(e) => updateNotifications({ weeklySummary: e.target.checked })}
                  className={`w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Weekly summary emails
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.mentionAlerts}
                  onChange={(e) => updateNotifications({ mentionAlerts: e.target.checked })}
                  className={`w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Mention alerts
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={notifications.projectUpdates}
                  onChange={(e) => updateNotifications({ projectUpdates: e.target.checked })}
                  className={`w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Project updates
                </span>
              </label>
            </div>
          </div>

          {/* Security */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Lock className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Security
              </h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                    Password
                  </p>
                  {security.lastPasswordChange && (
                    <p className={`text-xs font-normal tracking-tighter mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      Last changed: {new Date(security.lastPasswordChange).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <button 
                  onClick={() => setShowPasswordModal(true)}
                  className={`text-sm font-normal tracking-tighter transition-colors ${isDark ? 'text-gray-100 hover:text-gray-300' : 'text-gray-900 hover:text-gray-700'}`}
                >
                  Change password
                </button>
              </div>
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={security.twoFactorEnabled}
                    onChange={(e) => updateSecurity({ twoFactorEnabled: e.target.checked })}
                    className={`w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                  />
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Enable two-factor authentication
                  </span>
                </label>
              </div>
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={security.loginAlerts}
                    onChange={(e) => updateSecurity({ loginAlerts: e.target.checked })}
                    className={`w-4 h-4 rounded focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                  />
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Login alerts via email
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Palette className={`w-5 h-5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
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
                  className={`w-4 h-4 focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Light mode
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="radio" 
                  name="theme" 
                  checked={theme === 'dark'}
                  onChange={() => setTheme('dark')}
                  className={`w-4 h-4 focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Dark mode
                </span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="radio" 
                  name="theme" 
                  checked={theme === 'system'}
                  onChange={() => setTheme('system')}
                  className={`w-4 h-4 focus:ring-offset-0 focus:ring-2 accent-gray-900 ${isDark ? 'border-[#555] bg-[#252525] focus:ring-gray-500' : 'border-gray-300 focus:ring-gray-500'}`}
                />
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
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
              className={`px-4 py-2 text-sm transition-colors font-normal tracking-tighter disabled:opacity-50 disabled:cursor-not-allowed ${
                isDark
                  ? 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            {hasUnsavedChanges && (
              <span className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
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
              onClick={(e) => e.stopPropagation()} 
              className={`relative z-10 w-full max-w-md p-6 ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  Change Password
                </h2>
                <button 
                  onClick={() => setShowPasswordModal(false)}
                  className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'}`}
                >
                  <X className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={`w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                        isDark 
                          ? 'bg-[#252525] border-[#3a3a3a] focus:border-gray-500 text-gray-100' 
                          : 'bg-gray-50 border-gray-200 focus:border-gray-900 text-gray-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                      ) : (
                        <Eye className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={`w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                        isDark 
                          ? 'bg-[#252525] border-[#3a3a3a] focus:border-gray-500 text-gray-100' 
                          : 'bg-gray-50 border-gray-200 focus:border-gray-900 text-gray-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      {showNewPassword ? (
                        <EyeOff className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                      ) : (
                        <Eye className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                      )}
                    </button>
                  </div>
                  <p className={`text-xs font-normal tracking-tighter mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    Must be at least 8 characters
                  </p>
                </div>

                <div>
                  <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                      isDark 
                        ? 'bg-[#252525] border-[#3a3a3a] focus:border-gray-500 text-gray-100' 
                        : 'bg-gray-50 border-gray-200 focus:border-gray-900 text-gray-900'
                    }`}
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
                    className={`px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border ${
                      isDark 
                        ? 'text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]' 
                        : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasswordChange}
                    disabled={isSaving}
                    className={`px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 ${
                      isDark 
                        ? 'text-black bg-white hover:bg-gray-100' 
                        : 'text-white bg-gray-900 hover:bg-gray-800'
                    }`}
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
            className={`fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 ${
              isDark ? 'bg-[#252525] text-gray-100' : 'bg-gray-900 text-white'
            }`}
          >
            <Check className="w-4 h-4" />
            <span className="text-sm font-normal tracking-tighter">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
