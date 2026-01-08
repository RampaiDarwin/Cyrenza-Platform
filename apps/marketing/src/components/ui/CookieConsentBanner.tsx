"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { useCookieConsent } from '@/contexts/CookieConsentContext';
import { Link, useLocation } from '@/lib/navigation';

export const CookieConsentBanner: React.FC = () => {
  const location = useLocation();
  const {
    isVisible,
    showSettings,
    openSettings,
    closeSettings,
    savePreferences,
    preferences,
  } = useCookieConsent();

  // Never show in workspace (/app routes)
  const isWorkspace = location.pathname.startsWith('/app');
  
  if (!isVisible || isWorkspace) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Cookie Popup - Mobile responsive */}
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:bottom-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-2xl z-[9999] sm:max-w-sm w-auto sm:w-full rounded-lg"
          >
            {showSettings ? (
              <CookieSettings 
                onSave={savePreferences} 
                onClose={closeSettings}
                currentPreferences={preferences}
              />
            ) : (
              <CookieBanner onOpenSettings={openSettings} />
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const CookieBanner: React.FC<{ onOpenSettings: () => void }> = ({ onOpenSettings }) => {
  const { acceptAll, rejectAll, hideBanner } = useCookieConsent();

  return (
    <div className="p-4">
      {/* Close button */}
      <button
        onClick={hideBanner}
        className="absolute top-3 right-3 text-gray-400 hover:text-gray-900 dark:hover:text-gray-300 transition-colors"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="pr-6">
        <p className="text-sm font-normal tracking-tight text-gray-900 dark:text-white mb-3">
          We use cookies to improve your experience.{' '}
          <Link to="/legal/privacy" className="underline hover:text-gray-600">
            Privacy
          </Link>
          {' · '}
          <Link to="/legal/cookies" className="underline hover:text-gray-600">
            Cookies
          </Link>
        </p>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              onClick={acceptAll}
              className="flex-1 px-3 py-1.5 bg-black text-white text-sm font-normal tracking-tight hover:bg-gray-800 transition-colors"
            >
              Accept
            </button>
            <button
              onClick={rejectAll}
              className="flex-1 px-3 py-1.5 text-sm font-normal tracking-tight text-gray-900 dark:text-white hover:text-gray-600 transition-colors"
            >
              Decline
            </button>
          </div>
          <button
            onClick={onOpenSettings}
            className="text-xs font-normal tracking-tight text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
          >
            Manage Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

const CookieSettings: React.FC<{
  onSave: (preferences: any) => void;
  onClose: () => void;
  currentPreferences: any;
}> = ({ onSave, onClose, currentPreferences }) => {
  const [tempPreferences, setTempPreferences] = React.useState(currentPreferences);

  const togglePreference = (key: string) => {
    if (key === 'necessary') return; // Cannot disable necessary cookies
    setTempPreferences((prev: any) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    onSave(tempPreferences);
  };

  const cookieTypes = [
    {
      key: 'necessary',
      title: 'Strictly Necessary',
      description: 'For site security, logins, and sessions.',
      required: true,
    },
    {
      key: 'analytics',
      title: 'Analytics & Performance',
      description: 'Helps us understand how visitors use Cyrenza to improve performance.',
      required: false,
    },
    {
      key: 'marketing',
      title: 'Marketing & Advertising',
      description: 'Helps us deliver more relevant content and ads across platforms.',
      required: false,
    },
    {
      key: 'functional',
      title: 'Functional / Preferences',
      description: 'Remembers your settings like language and dark mode.',
      required: false,
    },
  ];

  return (
    <div className="p-6 max-h-[80vh] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="heading-quaternary text-primary-content">
          Cookie Preferences
        </h3>
        <button
          onClick={onClose}
          className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          aria-label="Close settings"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Cookie Types */}
      <div className="space-y-2 mb-4">
        {cookieTypes.map(({ key, title, description, required }) => (
          <div 
            key={key}
            className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-gray-700"
          >
            <div className="flex-1 pr-3">
              <div className="text-xs font-normal tracking-tight text-gray-900 dark:text-white">{title}</div>
              <div className="text-xs font-normal tracking-tight text-gray-500 dark:text-gray-400">{description}</div>
            </div>
            
            {required ? (
              <div className="text-xs font-normal tracking-tight text-gray-500 dark:text-gray-400">Always On</div>
            ) : (
              <button
                onClick={() => togglePreference(key)}
                className={`relative inline-flex h-4 w-7 items-center transition-colors flex-shrink-0 ${
                  tempPreferences[key] ? 'bg-black dark:bg-white' : 'bg-gray-200 dark:bg-gray-600'
                }`}
                role="switch"
                aria-checked={tempPreferences[key]}
              >
                <span
                  className={`inline-block h-3 w-3 transform transition-transform ${
                    tempPreferences[key] 
                      ? 'translate-x-3.5 bg-white dark:bg-black' 
                      : 'translate-x-0.5 bg-white'
                  }`}
                />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={onClose}
          size="sm"
          className="flex-1 text-caption"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          size="sm"
          className="flex-1 text-caption bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200"
        >
          Save
        </Button>
      </div>
    </div>
  );
};
