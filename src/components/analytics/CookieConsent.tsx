import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface CookiePreferences {
  strictlyNecessary: boolean; // Always true
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
}

/**
 * CookieConsent Component
 * 
 * Minimal cookie consent with granular preference controls.
 * Users can enable/disable individual cookie categories.
 */
export const CookieConsent: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    strictlyNecessary: true, // Always enabled
    analytics: false,
    marketing: false,
    functional: false,
  });

  useEffect(() => {
    const savedPrefs = localStorage.getItem('cookie-preferences');
    if (!savedPrefs) {
      setShowBanner(true);
    } else {
      const prefs = JSON.parse(savedPrefs);
      setPreferences(prefs);
      updateGoogleConsent(prefs.analytics);
    }

    // Listen for custom event to reopen settings
    const handleReopenSettings = () => {
      setShowBanner(true);
      setShowPreferences(true);
    };
    window.addEventListener('openCookieSettings', handleReopenSettings);
    
    return () => {
      window.removeEventListener('openCookieSettings', handleReopenSettings);
    };
  }, []);

  const updateGoogleConsent = (analyticsEnabled: boolean) => {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        'analytics_storage': analyticsEnabled ? 'granted' : 'denied',
        'ad_storage': 'denied', // We don't use ads
        'ad_user_data': 'denied',
        'ad_personalization': 'denied',
      });
    }
  };

  const handleSavePreferences = () => {
    localStorage.setItem('cookie-preferences', JSON.stringify(preferences));
    updateGoogleConsent(preferences.analytics);
    setShowBanner(false);
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = { 
      strictlyNecessary: true, 
      analytics: true, 
      marketing: true,
      functional: true 
    };
    setPreferences(allAccepted);
    localStorage.setItem('cookie-preferences', JSON.stringify(allAccepted));
    updateGoogleConsent(true);
    setShowBanner(false);
  };

  const handleDeclineAll = () => {
    const essentialOnly: CookiePreferences = { 
      strictlyNecessary: true, 
      analytics: false, 
      marketing: false,
      functional: false 
    };
    setPreferences(essentialOnly);
    localStorage.setItem('cookie-preferences', JSON.stringify(essentialOnly));
    updateGoogleConsent(false);
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-6 left-6 z-[9999] max-w-sm">
      <div className="bg-white border border-gray-200 p-4">
        <button
          onClick={() => setShowBanner(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-900 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pr-6">
          <p className="text-sm font-normal tracking-tight text-gray-900 mb-3">
            We use cookies to improve your experience.{' '}
            <a href="/legal/privacy" className="underline hover:text-gray-600">
              Privacy
            </a>
            {' · '}
            <a href="/legal/cookies" className="underline hover:text-gray-600">
              Cookies
            </a>
          </p>

          {/* Cookie Preferences */}
          {showPreferences && (
            <div className="mb-3 space-y-2">
              {/* Strictly Necessary Cookies */}
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <div className="flex-1 pr-3">
                  <div className="text-xs font-normal tracking-tight text-gray-900">Strictly Necessary</div>
                  <div className="text-xs font-normal tracking-tight text-gray-500">For site security, logins, and sessions.</div>
                </div>
                <div className="text-xs font-normal tracking-tight text-gray-500">Always On</div>
              </div>

              {/* Analytics & Performance Cookies */}
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <div className="flex-1 pr-3">
                  <div className="text-xs font-normal tracking-tight text-gray-900">Analytics & Performance</div>
                  <div className="text-xs font-normal tracking-tight text-gray-500">Helps us understand how visitors use Cyrenza to improve performance.</div>
                </div>
                <button
                  onClick={() => setPreferences(prev => ({ ...prev, analytics: !prev.analytics }))}
                  className={`relative inline-flex h-4 w-7 items-center transition-colors flex-shrink-0 ${
                    preferences.analytics ? 'bg-black' : 'bg-gray-200'
                  }`}
                  role="switch"
                  aria-checked={preferences.analytics}
                >
                  <span
                    className={`inline-block h-3 w-3 transform bg-white transition-transform ${
                      preferences.analytics ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Marketing & Advertising Cookies */}
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <div className="flex-1 pr-3">
                  <div className="text-xs font-normal tracking-tight text-gray-900">Marketing & Advertising</div>
                  <div className="text-xs font-normal tracking-tight text-gray-500">Helps us deliver more relevant content and ads across platforms.</div>
                </div>
                <button
                  onClick={() => setPreferences(prev => ({ ...prev, marketing: !prev.marketing }))}
                  className={`relative inline-flex h-4 w-7 items-center transition-colors flex-shrink-0 ${
                    preferences.marketing ? 'bg-black' : 'bg-gray-200'
                  }`}
                  role="switch"
                  aria-checked={preferences.marketing}
                >
                  <span
                    className={`inline-block h-3 w-3 transform bg-white transition-transform ${
                      preferences.marketing ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Functional / Preferences Cookies */}
              <div className="flex items-center justify-between py-2">
                <div className="flex-1 pr-3">
                  <div className="text-xs font-normal tracking-tight text-gray-900">Functional / Preferences</div>
                  <div className="text-xs font-normal tracking-tight text-gray-500">Remembers your settings like language and dark mode.</div>
                </div>
                <button
                  onClick={() => setPreferences(prev => ({ ...prev, functional: !prev.functional }))}
                  className={`relative inline-flex h-4 w-7 items-center transition-colors flex-shrink-0 ${
                    preferences.functional ? 'bg-black' : 'bg-gray-200'
                  }`}
                  role="switch"
                  aria-checked={preferences.functional}
                >
                  <span
                    className={`inline-block h-3 w-3 transform bg-white transition-transform ${
                      preferences.functional ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2">
            {showPreferences ? (
              <>
                <button
                  onClick={handleSavePreferences}
                  className="w-full px-3 py-1.5 bg-black text-white text-sm font-normal tracking-tight hover:bg-gray-800 transition-colors"
                >
                  Save Preferences
                </button>
                <button
                  onClick={() => setShowPreferences(false)}
                  className="text-xs font-normal tracking-tight text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <div className="flex gap-2">
                  <button
                    onClick={handleAcceptAll}
                    className="flex-1 px-3 py-1.5 bg-black text-white text-sm font-normal tracking-tight hover:bg-gray-800 transition-colors"
                  >
                    Accept
                  </button>
                  <button
                    onClick={handleDeclineAll}
                    className="flex-1 px-3 py-1.5 text-sm font-normal tracking-tight text-gray-900 hover:text-gray-600 transition-colors"
                  >
                    Decline
                  </button>
                </div>
                <button
                  onClick={() => setShowPreferences(true)}
                  className="text-xs font-normal tracking-tight text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Manage Preferences
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper to reopen cookie settings
export const openCookieSettings = () => {
  window.dispatchEvent(new CustomEvent('openCookieSettings'));
};
