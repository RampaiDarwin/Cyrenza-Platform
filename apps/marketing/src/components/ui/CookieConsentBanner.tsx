"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import {
  useCookieConsent,
  type CookiePreferences,
} from '@/contexts/CookieConsentContext';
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
          {/* Cookie Popup - Squared design */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:bottom-6 bg-white border border-gray-200 shadow-lg z-[9999] sm:max-w-sm w-auto sm:w-full"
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
    <div className="p-5">
      {/* Close button */}
      <button
        onClick={hideBanner}
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 transition-colors"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="pr-6">
        <p className="text-body-small text-primary-content mb-4">
          We use cookies to enhance your experience.{' '}
          <Link to="/legal/privacy" className="text-link underline hover:text-gray-600">
            Privacy
          </Link>
          {' · '}
          <Link to="/legal/cookies" className="text-link underline hover:text-gray-600">
            Cookies
          </Link>
        </p>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              onClick={acceptAll}
              className="flex-1 px-4 py-2 bg-black text-white text-button rounded-full hover:opacity-80 transition-opacity"
            >
              Accept
            </button>
            <button
              onClick={rejectAll}
              className="flex-1 px-4 py-2 border border-gray-200 text-button text-gray-900 hover:bg-gray-50 transition-colors"
            >
              Decline
            </button>
          </div>
          <button
            onClick={onOpenSettings}
            className="text-caption text-secondary-content hover:text-primary-content transition-colors py-1"
          >
            Manage Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

const CookieSettings: React.FC<{
  onSave: (preferences: CookiePreferences) => void;
  onClose: () => void;
  currentPreferences: CookiePreferences;
}> = ({ onSave, onClose, currentPreferences }) => {
  const [tempPreferences, setTempPreferences] = React.useState<CookiePreferences>(currentPreferences);

  const togglePreference = (key: keyof CookiePreferences) => {
    if (key === 'necessary') return; // Cannot disable necessary cookies
    setTempPreferences((previous) => ({ ...previous, [key]: !previous[key] }));
  };

  const handleSave = () => {
    onSave(tempPreferences);
  };

  const cookieTypes: Array<{
    key: keyof CookiePreferences;
    title: string;
    description: string;
    required: boolean;
  }> = [
    {
      key: 'necessary',
      title: 'Essential',
      description: 'Required for site functionality.',
      required: true,
    },
    {
      key: 'analytics',
      title: 'Analytics',
      description: 'Helps us understand usage patterns.',
      required: false,
    },
    {
      key: 'marketing',
      title: 'Marketing',
      description: 'Enables personalized content.',
      required: false,
    },
    {
      key: 'functional',
      title: 'Preferences',
      description: 'Remembers your settings.',
      required: false,
    },
  ];

  return (
    <div className="p-5 max-h-[75vh] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="heading-quaternary text-primary-content">
          Cookie Settings
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-900 transition-colors"
          aria-label="Close settings"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Cookie Types */}
      <div className="space-y-2 mb-5">
        {cookieTypes.map(({ key, title, description, required }) => (
          <div 
            key={key}
            className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
          >
            <div className="flex-1 pr-4">
              <div className="text-body-small font-medium text-primary-content">{title}</div>
              <div className="text-caption text-secondary-content">{description}</div>
            </div>
            
            {required ? (
              <div className="text-caption text-secondary-content">Required</div>
            ) : (
              <button
                onClick={() => togglePreference(key)}
                className={`relative inline-flex h-4 w-8 min-h-0 items-center rounded-full transition-colors flex-shrink-0 ${
                  tempPreferences[key] ? 'bg-black' : 'bg-gray-200'
                }`}
                role="switch"
                aria-checked={tempPreferences[key]}
              >
                <span
                  className={`inline-block h-3 w-3 rounded-full bg-white transform transition-transform ${
                    tempPreferences[key] ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 px-4 py-2 border border-gray-200 text-button text-gray-900 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="flex-1 px-4 py-2 bg-black text-white text-button rounded-full hover:opacity-80 transition-opacity"
        >
          Save
        </button>
      </div>
    </div>
  );
};
