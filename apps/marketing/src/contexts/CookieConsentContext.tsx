"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface CookiePreferences {
  necessary: boolean;      // Always true, cannot be disabled
  functional: boolean;     // User preferences, settings
  analytics: boolean;      // Google Analytics, usage tracking
  marketing: boolean;      // Advertising, remarketing
}

export interface CookieConsentContextType {
  isConsentGiven: boolean;
  preferences: CookiePreferences;
  isVisible: boolean;
  showSettings: boolean;
  acceptAll: () => void;
  rejectAll: () => void;
  savePreferences: (preferences: CookiePreferences) => void;
  openSettings: () => void;
  closeSettings: () => void;
  hideBanner: () => void;
  resetConsent: () => void;
}

const CookieConsentContext = createContext<CookieConsentContextType | undefined>(undefined);

export const useCookieConsent = () => {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error('useCookieConsent must be used within a CookieConsentProvider');
  }
  return context;
};

const STORAGE_KEY = 'cyrenza-cookie-consent';
const CONSENT_VERSION = '1.0'; // Increment when cookie policy changes

interface StoredConsent {
  version: string;
  preferences: CookiePreferences;
  timestamp: number;
  isConsentGiven: boolean;
}

const defaultPreferences: CookiePreferences = {
  necessary: true,
  functional: false,
  analytics: false,
  marketing: false,
};

interface CookieConsentProviderProps {
  children: ReactNode;
}

export const CookieConsentProvider: React.FC<CookieConsentProviderProps> = ({ children }) => {
  const [isConsentGiven, setIsConsentGiven] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>(defaultPreferences);
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Load saved consent from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const consent: StoredConsent = JSON.parse(stored);
        
        // Check if consent is still valid (same version and not expired)
        const isExpired = Date.now() - consent.timestamp > 365 * 24 * 60 * 60 * 1000; // 1 year
        const isCurrentVersion = consent.version === CONSENT_VERSION;
        
        if (!isExpired && isCurrentVersion && consent.isConsentGiven) {
          setIsConsentGiven(true);
          setPreferences(consent.preferences);
          setIsVisible(false);
        } else {
          // Consent expired or version changed - show banner again
          setIsVisible(true);
        }
      } else {
        // No previous consent - show banner
        setIsVisible(true);
      }
    } catch (error) {
      console.error('Error loading cookie consent:', error);
      setIsVisible(true);
    }
  }, []);

  // Apply cookie preferences to actual cookies/analytics
  useEffect(() => {
    if (isConsentGiven) {
      // Enable/disable analytics based on consent
      if (preferences.analytics) {
        // Enable Google Analytics
        if (typeof window !== 'undefined' && window.gtag) {
          (window.gtag as any)('consent', 'update', {
            analytics_storage: 'granted',
          });
        }
      } else {
        // Disable Google Analytics
        if (typeof window !== 'undefined' && window.gtag) {
          (window.gtag as any)('consent', 'update', {
            analytics_storage: 'denied',
          });
        }
      }

      // Enable/disable marketing cookies
      if (preferences.marketing) {
        if (typeof window !== 'undefined' && window.gtag) {
          (window.gtag as any)('consent', 'update', {
            ad_storage: 'granted',
            ad_user_data: 'granted',
            ad_personalization: 'granted',
          });
        }
      } else {
        if (typeof window !== 'undefined' && window.gtag) {
          (window.gtag as any)('consent', 'update', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
          });
        }
      }
    }
  }, [isConsentGiven, preferences]);

  const saveConsentToStorage = (newPreferences: CookiePreferences) => {
    const consent: StoredConsent = {
      version: CONSENT_VERSION,
      preferences: newPreferences,
      timestamp: Date.now(),
      isConsentGiven: true,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  };

  const acceptAll = () => {
    const newPreferences: CookiePreferences = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    setPreferences(newPreferences);
    setIsConsentGiven(true);
    setIsVisible(false);
    setShowSettings(false);
    saveConsentToStorage(newPreferences);
  };

  const rejectAll = () => {
    const newPreferences: CookiePreferences = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    };
    setPreferences(newPreferences);
    setIsConsentGiven(true);
    setIsVisible(false);
    setShowSettings(false);
    saveConsentToStorage(newPreferences);
  };

  const savePreferences = (newPreferences: CookiePreferences) => {
    // Ensure necessary cookies are always enabled
    const safePreferences = { ...newPreferences, necessary: true };
    setPreferences(safePreferences);
    setIsConsentGiven(true);
    setIsVisible(false);
    setShowSettings(false);
    saveConsentToStorage(safePreferences);
  };

  const openSettings = () => {
    setShowSettings(true);
  };

  const closeSettings = () => {
    setShowSettings(false);
  };

  const hideBanner = () => {
    setIsVisible(false);
  };

  const resetConsent = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsConsentGiven(false);
    setPreferences(defaultPreferences);
    setIsVisible(true);
    setShowSettings(false);
  };

  return (
    <CookieConsentContext.Provider
      value={{
        isConsentGiven,
        preferences,
        isVisible,
        showSettings,
        acceptAll,
        rejectAll,
        savePreferences,
        openSettings,
        closeSettings,
        hideBanner,
        resetConsent,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
};

// Type for gtag (Google Analytics)

